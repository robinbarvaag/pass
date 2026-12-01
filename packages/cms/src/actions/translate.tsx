import {
  applyFieldTranslations,
  buildDocumentTranslation,
  extractDocumentUnits,
  extractFieldUnits,
  KEEP_TERMS,
  type PatchOperation,
  type TranslateResult,
  type Unit,
} from "@autopass/translate";
import { TranslateIcon } from "@sanity/icons/Translate";
import { Badge, Box, Button, Card, Checkbox, Flex, Radio, Stack, Text } from "@sanity/ui";
import { useCallback, useId, useMemo, useState } from "react";
import {
  type DocumentActionComponent,
  type DocumentActionProps,
  type SanityClient,
  useClient,
  useDocumentOperation,
} from "sanity";
import { apiVersion } from "../env";
import { BASE_LANGUAGE, DOC_I18N_TYPES, FIELD_I18N_TYPES, LANGS } from "../languages";

const TARGETS = LANGS.filter((l) => l.id !== BASE_LANGUAGE);
const FIELD_TYPES = new Set<string>(FIELD_I18N_TYPES);
const DOC_TYPES = new Set<string>(DOC_I18N_TYPES);
const ROUTE = "/api/translate";

type Doc = Record<string, unknown> & { _id: string; _type: string };
type LangStatus =
  | { state: "running" }
  | { state: "skipped"; reason: string }
  | { state: "done"; translated: number; failed: string[]; warnings: string[]; note?: string }
  | { state: "error"; message: string };

async function callRoute(client: SanityClient, target: string, units: Unit[]) {
  const token = client.config().token;
  if (!token) throw new Error("Fant ikke innloggingen din. Logg ut av Studio og inn igjen.");
  const response = await fetch(ROUTE, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      target,
      units: units.map(({ id, kind, text }) => ({ id, kind, text })),
    }),
  });
  const json = (await response.json().catch(() => ({}))) as TranslateResult & { error?: string };
  if (!response.ok) throw new Error(json.error ?? `Oversettelsen feilet (${response.status})`);
  return json;
}

function summarize(units: Unit[], result: TranslateResult) {
  const failed: string[] = [];
  const warnings: string[] = [];
  for (const unit of units) {
    const issue = result.issues[unit.id];
    if (issue?.errors.length) failed.push(`${unit.id}: ${issue.errors[0]}`);
    for (const w of issue?.warnings ?? []) warnings.push(`${unit.id}: ${w}`);
  }
  return { translated: Object.keys(result.translations).length, failed, warnings };
}

const translationsOf = (result: TranslateResult) => new Map(Object.entries(result.translations));

// ---- document-level i18n (page, notice): one document per language ----

type Metadata = {
  _id: string;
  translations?: { language?: string; value?: { _ref?: string } }[];
};

/** `page-nb-klage` → `page-en-klage`; otherwise `<id>-en`. No dots: they make documents private. */
function translationId(sourceId: string, target: string): string {
  const match = /^([a-z]+)-nb-(.+)$/.exec(sourceId);
  return match ? `${match[1]}-${target}-${match[2]}` : `${sourceId}-${target}`;
}

function reference(language: string, ref: string) {
  return {
    _key: crypto.randomUUID().slice(0, 12),
    _type: "internationalizedArrayReferenceValue",
    language,
    value: { _type: "reference", _ref: ref, _weak: true },
  };
}

async function translateDocument(
  client: SanityClient,
  publishedId: string,
  source: Doc,
  target: string,
  replace: boolean,
): Promise<LangStatus> {
  const metadata = await client.fetch<Metadata | null>(
    `*[_type == "translation.metadata" && references($id)][0]{_id, translations[]{language, value}}`,
    { id: publishedId },
  );
  const existingId = metadata?.translations?.find((t) => t.language === target)?.value?._ref;
  if (existingId && !replace) return { state: "skipped", reason: "Finnes allerede" };

  const units = extractDocumentUnits(source, { keep: KEEP_TERMS });
  const result = await callRoute(client, target, units);
  const translated = buildDocumentTranslation(source, units, translationsOf(result), target);
  const summary = summarize(units, result);

  const targetId = existingId ?? translationId(publishedId, target);
  const tx = client.transaction();
  if (existingId) {
    tx.createOrReplace({ ...translated, _id: `drafts.${targetId}`, _type: source._type });
  } else {
    tx.create({ ...translated, _id: `drafts.${targetId}`, _type: source._type });
    const metadataId = metadata?._id ?? crypto.randomUUID();
    const sourceRef = reference(BASE_LANGUAGE, publishedId);
    tx.createIfNotExists({
      _id: metadataId,
      _type: "translation.metadata",
      schemaTypes: [source._type],
      translations: [sourceRef],
    });
    tx.patch(metadataId, (p) =>
      p
        .setIfMissing({ translations: [sourceRef] })
        .insert("after", "translations[-1]", [reference(target, targetId)]),
    );
  }
  await tx.commit({ tag: "autopass.translate" });

  const note = existingId ? "Utkastet er erstattet" : "Nytt utkast opprettet";
  return { state: "done", ...summary, note };
}

// ---- dialog ----

type DialogProps = { props: DocumentActionProps; mode: "field" | "document"; onClose: () => void };

function TranslateDialog({ props, mode, onClose }: DialogProps) {
  const client = useClient({ apiVersion });
  const { patch } = useDocumentOperation(props.id, props.type);
  const id = useId();
  const source = (props.draft ?? props.published) as Doc | null;
  const [selected, setSelected] = useState<Set<string>>(() => new Set(TARGETS.map((l) => l.id)));
  const [replace, setReplace] = useState(false);
  const [status, setStatus] = useState<Record<string, LangStatus>>({});
  const running = Object.values(status).some((s) => s.state === "running");
  const finished = Object.keys(status).length > 0 && !running;

  const toggle = (lang: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(lang)) next.delete(lang);
      else next.add(lang);
      return next;
    });

  const run = useCallback(async () => {
    if (!source) return;
    const langs = TARGETS.map((l) => l.id).filter((l) => selected.has(l));
    const set = (lang: string, s: LangStatus) => setStatus((prev) => ({ ...prev, [lang]: s }));
    for (const lang of langs) set(lang, { state: "running" });

    if (mode === "document") {
      await Promise.all(
        langs.map(async (lang) => {
          try {
            set(lang, await translateDocument(client, props.id, source, lang, replace));
          } catch (e) {
            set(lang, { state: "error", message: e instanceof Error ? e.message : String(e) });
          }
        }),
      );
      return;
    }

    // Field-level: translate languages in parallel, then patch once so nothing is overwritten.
    const results = await Promise.all(
      langs.map(async (lang) => {
        const units = extractFieldUnits(source, {
          target: lang,
          onlyMissing: !replace,
          keep: KEEP_TERMS,
        });
        if (units.length === 0) {
          set(lang, { state: "skipped", reason: "Ingen felt å oversette" });
          return null;
        }
        try {
          return { lang, units, result: await callRoute(client, lang, units) };
        } catch (e) {
          set(lang, { state: "error", message: e instanceof Error ? e.message : String(e) });
          return null;
        }
      }),
    );
    let current: Doc = source;
    const patches: PatchOperation[] = [];
    for (const r of results) {
      if (!r) continue;
      const applied = applyFieldTranslations(current, r.units, translationsOf(r.result), r.lang);
      current = applied.doc;
      patches.push(...applied.patches);
    }
    if (patches.length) patch.execute(patches);
    for (const r of results) {
      if (r) set(r.lang, { state: "done", ...summarize(r.units, r.result) });
    }
  }, [client, mode, patch, props.id, replace, selected, source]);

  const ready = useMemo(
    () => selected.size > 0 && !!source && !running,
    [selected, source, running],
  );

  return (
    <Stack gap={4} padding={4}>
      <Text size={1} muted>
        {mode === "field"
          ? "Bokmål oversettes med KI og legges i utkastet. Se over og publiser selv."
          : "Hvert språk blir et eget utkast koblet til denne siden. Se over og publiser selv."}
      </Text>

      <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
        <legend>
          <Text size={1} weight="semibold">
            Språk
          </Text>
        </legend>
        <Stack gap={3} marginTop={3}>
          {TARGETS.map((lang) => (
            <Flex key={lang.id} align="center" gap={3}>
              <Checkbox
                id={`${id}-${lang.id}`}
                checked={selected.has(lang.id)}
                disabled={running}
                onChange={() => toggle(lang.id)}
              />
              <Box flex={1}>
                <Text as="label" htmlFor={`${id}-${lang.id}`} size={1}>
                  {lang.title} ({lang.id})
                </Text>
              </Box>
              <StatusBadge status={status[lang.id]} />
            </Flex>
          ))}
        </Stack>
      </fieldset>

      <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
        <legend>
          <Text size={1} weight="semibold">
            Hva skal oversettes
          </Text>
        </legend>
        <Stack gap={3} marginTop={3}>
          <Flex align="center" gap={3}>
            <Radio
              id={`${id}-missing`}
              name={`${id}-mode`}
              checked={!replace}
              disabled={running}
              onChange={() => setReplace(false)}
            />
            <Text as="label" htmlFor={`${id}-missing`} size={1}>
              {mode === "field" ? "Bare felt som mangler oversettelse" : "Bare språk som mangler"}
            </Text>
          </Flex>
          <Flex align="center" gap={3}>
            <Radio
              id={`${id}-all`}
              name={`${id}-mode`}
              checked={replace}
              disabled={running}
              onChange={() => setReplace(true)}
            />
            <Text as="label" htmlFor={`${id}-all`} size={1}>
              {mode === "field"
                ? "Alt på nytt (overskriver eksisterende oversettelser)"
                : "Alle valgte språk (erstatter eksisterende utkast)"}
            </Text>
          </Flex>
        </Stack>
      </fieldset>

      <div aria-live="polite">
        <Stack gap={3}>
          {TARGETS.map((lang) => (
            <StatusDetails key={lang.id} title={lang.title} status={status[lang.id]} />
          ))}
        </Stack>
      </div>

      <Flex gap={2} justify="flex-end">
        <Button
          mode="ghost"
          text={finished ? "Lukk" : "Avbryt"}
          onClick={onClose}
          disabled={running}
        />
        {!finished && (
          <Button
            tone="primary"
            icon={TranslateIcon}
            text={running ? "Oversetter …" : "Oversett"}
            loading={running}
            disabled={!ready}
            onClick={run}
          />
        )}
      </Flex>
    </Stack>
  );
}

function StatusBadge({ status }: { status: LangStatus | undefined }) {
  if (!status) return null;
  const map = {
    running: { tone: "primary", text: "Oversetter" },
    skipped: { tone: "default", text: "Hoppet over" },
    error: { tone: "critical", text: "Feil" },
    done: { tone: "positive", text: "Ferdig" },
  } as const;
  const { tone, text } =
    status.state === "done" && status.failed.length
      ? ({ tone: "caution", text: "Delvis" } as const)
      : map[status.state];
  return <Badge tone={tone}>{text}</Badge>;
}

function StatusDetails({ title, status }: { title: string; status: LangStatus | undefined }) {
  if (!status || status.state === "running") return null;
  if (status.state === "skipped") {
    return (
      <Text size={1} muted>
        {title}: {status.reason}
      </Text>
    );
  }
  if (status.state === "error") {
    return (
      <Card tone="critical" padding={3} radius={2}>
        <Text size={1}>
          {title}: {status.message}
        </Text>
      </Card>
    );
  }
  const lines = [...status.failed.map((f) => `Ikke oversatt: ${f}`), ...status.warnings];
  return (
    <Card tone={status.failed.length ? "caution" : "positive"} padding={3} radius={2}>
      <Stack gap={2}>
        <Text size={1}>
          {title}: {status.translated} felt oversatt{status.note ? `. ${status.note}` : ""}.
        </Text>
        {lines.slice(0, 8).map((line) => (
          <Text key={line} size={1} muted>
            {line}
          </Text>
        ))}
        {lines.length > 8 && (
          <Text size={1} muted>
            … og {lines.length - 8} til
          </Text>
        )}
      </Stack>
    </Card>
  );
}

/** «Oversett»: our own AI translation, not Sanity AI Assist. Provider is chosen on the server. */
export const TranslateAction: DocumentActionComponent = (props) => {
  const [open, setOpen] = useState(false);
  const source = (props.draft ?? props.published) as Doc | null;
  const mode = FIELD_TYPES.has(props.type)
    ? "field"
    : DOC_TYPES.has(props.type)
      ? "document"
      : null;
  if (!mode) return null;
  if (mode === "document" && source?.language !== BASE_LANGUAGE) return null;

  return {
    label: "Oversett",
    icon: TranslateIcon,
    disabled: !source,
    title: source ? "Oversett bokmål til de andre språkene med KI" : "Lagre dokumentet først",
    onHandle: () => setOpen(true),
    dialog: open && {
      type: "dialog",
      header: "Oversett med KI",
      onClose: () => setOpen(false),
      content: <TranslateDialog props={props} mode={mode} onClose={() => setOpen(false)} />,
    },
  };
};
