import {
  applyFieldTranslations,
  buildDocumentTranslation,
  type Collected,
  collectReferenced,
  extractDocumentUnits,
  extractFieldUnits,
  type PatchOperation,
  publishedId,
  scopeUnits,
  type TranslateResult,
  type Unit,
  unscopeTranslations,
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
  useSchema,
} from "sanity";
import { IntentLink } from "sanity/router";
import { apiVersion } from "../env";
import { BASE_LANGUAGE, DOC_I18N_TYPES, FIELD_I18N_TYPES, TARGET_LANGS } from "../languages";
import { singletons } from "../singletons";

const TARGETS = TARGET_LANGS;
const FIELD_TYPES = new Set<string>(FIELD_I18N_TYPES);
const DOC_TYPES = new Set<string>(DOC_I18N_TYPES);
/** Home, menu and settings are edited on their own, never pulled in through a reference. */
const SINGLETON_IDS = new Set<string>(singletons.map((s) => s.documentId));
const ROUTE = "/api/translate";
/** The route accepts 600 units per call; stay below so one call never gets rejected. */
const UNITS_PER_CALL = 400;

type Doc = Record<string, unknown> & { _id: string; _type: string; _rev?: string };
type LangStatus =
  | { state: "running" }
  | { state: "skipped"; reason: string }
  | { state: "done"; translated: number; failed: string[]; warnings: string[]; note?: string }
  | { state: "error"; message: string };

async function callRouteOnce(token: string, target: string, units: Unit[]) {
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

async function callRoute(client: SanityClient, target: string, units: Unit[]) {
  const token = client.config().token;
  if (!token) throw new Error("Fant ikke innloggingen din. Logg ut av Studio og inn igjen.");
  const merged: TranslateResult = {
    translations: {},
    issues: {},
    model: "",
    usage: { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
  };
  for (let i = 0; i < units.length; i += UNITS_PER_CALL) {
    const result = await callRouteOnce(token, target, units.slice(i, i + UNITS_PER_CALL));
    Object.assign(merged.translations, result.translations);
    Object.assign(merged.issues, result.issues);
    merged.model = result.model;
  }
  return merged;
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

// ---- referenced documents (field-level): tasks on the home page, rules on a task … ----

/** A referenced document that got translations in this run. */
type RefOutcome = {
  id: string;
  type: string;
  label: string;
  /** It had unpublished changes before we came: the editor must review those too. */
  hadDraft: boolean;
};

type RefsState = {
  outcomes: RefOutcome[];
  /** Pages and notices it shows: translated on their own, one document per language. */
  pages: number;
  truncated: boolean;
  error?: string;
};

/** Draft if there is one, otherwise published, so we build on what the editor sees. */
async function loadLatest(client: SanityClient, ids: string[]): Promise<Doc[]> {
  const found = await client
    .withConfig({ perspective: "raw" })
    .fetch<Doc[]>("*[_id in $ids || _id in $drafts]", {
      ids,
      drafts: ids.map((id) => `drafts.${id}`),
    });
  const latest = new Map<string, Doc>();
  for (const doc of found) {
    const id = publishedId(doc._id);
    if (doc._id.startsWith("drafts.") || !latest.has(id)) latest.set(id, doc);
  }
  return ids.flatMap((id) => latest.get(id) ?? []);
}

/**
 * Field-i18n documents that point *to* a type and are shown on its page: the rules listed on a
 * task. Pages and notices point to tasks too, but are translated one document per language.
 */
const INCOMING: Record<string, readonly string[]> = { task: ["rule"] };

async function loadIncoming(client: SanityClient, docs: { _id: string; _type: string }[]) {
  const ids: string[] = [];
  const types = new Set<string>();
  for (const doc of docs) {
    const from = INCOMING[doc._type];
    if (!from) continue;
    ids.push(publishedId(doc._id));
    for (const t of from) types.add(t);
  }
  if (!ids.length) return [];
  const found = await client
    .withConfig({ perspective: "raw" })
    .fetch<string[]>("*[_type in $types && references($ids)]._id", { ids, types: [...types] });
  return found.map(publishedId);
}

function findReferenced(client: SanityClient, source: Doc): Promise<Collected<Doc>> {
  return collectReferenced<Doc>(source, {
    load: (ids) => loadLatest(client, ids),
    incoming: (docs) => loadIncoming(client, docs),
    accept: (doc) => FIELD_TYPES.has(doc._type) && !SINGLETON_IDS.has(publishedId(doc._id)),
  });
}

function labelOf(doc: Doc): string {
  for (const field of ["title", "name"]) {
    const value = doc[field];
    if (typeof value === "string" && value) return value;
    if (Array.isArray(value)) {
      const nb = value.find((i) => i?.language === BASE_LANGUAGE)?.value;
      if (typeof nb === "string" && nb) return nb;
    }
  }
  return publishedId(doc._id);
}

const SYSTEM_FIELDS = ["_rev", "_createdAt", "_updatedAt", "_system"];

/**
 * Write the translations of referenced documents to their drafts in one transaction. An existing
 * draft is patched (and must not have changed since we read it); otherwise a new draft is made
 * from the published document plus the translations, and nothing else.
 */
async function writeReferenced(
  client: SanityClient,
  changes: { doc: Doc; next: Doc; patches: PatchOperation[] }[],
) {
  const tx = client.transaction();
  for (const { doc, next, patches } of changes) {
    const draftId = `drafts.${publishedId(doc._id)}`;
    if (doc._id === draftId) {
      patches.forEach((op, i) => {
        tx.patch(draftId, i === 0 && doc._rev ? { ...op, ifRevisionID: doc._rev } : op);
      });
    } else {
      const fresh: Doc = { ...next, _id: draftId };
      for (const field of SYSTEM_FIELDS) delete fresh[field];
      tx.create(fresh);
    }
  }
  await tx.commit({ tag: "autopass.translate" });
}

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

  const units = extractDocumentUnits(source);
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
  const [withRefs, setWithRefs] = useState(true);
  const [refs, setRefs] = useState<RefsState | null>(null);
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

    // Field-level: this document and, if chosen, the documents it shows (tasks on the home page,
    // rules on a task …). One route call per language with the units of every document.
    let found: Collected<Doc> = { docs: [], skipped: [], truncated: false };
    if (withRefs) {
      try {
        found = await findReferenced(client, source);
      } catch (e) {
        const message = `Fant ikke dokumentene denne viser til: ${e instanceof Error ? e.message : e}`;
        for (const lang of langs) set(lang, { state: "error", message });
        return;
      }
    }
    const docs = [source, ...found.docs];
    const scopeOf = (doc: Doc) => publishedId(doc._id);

    const results = await Promise.all(
      langs.map(async (lang) => {
        const perDoc = docs.map((doc) =>
          extractFieldUnits(doc, { target: lang, onlyMissing: !replace }),
        );
        const units = docs.flatMap((doc, i) => scopeUnits(scopeOf(doc), perDoc[i] ?? []));
        if (units.length === 0) {
          set(lang, { state: "skipped", reason: "Ingen felt å oversette" });
          return null;
        }
        try {
          return { lang, perDoc, units, result: await callRoute(client, lang, units) };
        } catch (e) {
          set(lang, { state: "error", message: e instanceof Error ? e.message : String(e) });
          return null;
        }
      }),
    );
    const ok = results.filter((r) => r !== null);

    // Every language into each document, in turn, so patches for one never overwrite another.
    const changes = docs.map((doc, i) => {
      let next: Doc = doc;
      const patches: PatchOperation[] = [];
      for (const r of ok) {
        const units = r.perDoc[i] ?? [];
        if (!units.length) continue;
        const translations = unscopeTranslations(scopeOf(doc), r.result.translations);
        const applied = applyFieldTranslations(next, units, translations, r.lang);
        next = applied.doc;
        patches.push(...applied.patches);
      }
      return { doc, next, patches };
    });

    const [main, ...referenced] = changes;
    if (main?.patches.length) patch.execute(main.patches);

    const changed = referenced.filter((c) => c.patches.length > 0);
    let error: string | undefined;
    if (changed.length) {
      try {
        await writeReferenced(client, changed);
      } catch (e) {
        error = e instanceof Error ? e.message : String(e);
      }
    }
    if (withRefs) {
      setRefs({
        outcomes: error
          ? []
          : changed.map(({ doc }) => ({
              id: publishedId(doc._id),
              type: doc._type,
              label: labelOf(doc),
              hadDraft: doc._id.startsWith("drafts."),
            })),
        pages: found.skipped.filter((d) => DOC_TYPES.has(d._type)).length,
        truncated: found.truncated,
        ...(error && { error }),
      });
    }
    for (const r of ok) set(r.lang, { state: "done", ...summarize(r.units, r.result) });
  }, [client, mode, patch, props.id, replace, selected, source, withRefs]);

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
          {mode === "field" && (
            <Flex align="flex-start" gap={3} marginTop={2}>
              <Checkbox
                id={`${id}-refs`}
                checked={withRefs}
                disabled={running}
                onChange={() => setWithRefs((v) => !v)}
              />
              <Stack gap={2}>
                <Text as="label" htmlFor={`${id}-refs`} size={1}>
                  Også det som vises sammen med dette dokumentet
                </Text>
                <Text size={1} muted>
                  Oppgaver, fritakstyper og selskap som dokumentet viser til, og reglene som står på
                  oppgavene. I flere ledd, og hvert dokument får sitt eget utkast.
                </Text>
              </Stack>
            </Flex>
          )}
        </Stack>
      </fieldset>

      <div aria-live="polite">
        <Stack gap={3}>
          {TARGETS.map((lang) => (
            <StatusDetails key={lang.id} title={lang.title} status={status[lang.id]} />
          ))}
          {refs && !running && <ReferencedSummary refs={refs} client={client} />}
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

type PublishState =
  | { state: "idle" }
  | { state: "running" }
  | { state: "done"; count: number }
  | { state: "error"; message: string };

function RefList({ items }: { items: RefOutcome[] }) {
  const schema = useSchema();
  return (
    <Stack as="ul" gap={2} style={{ margin: 0, paddingLeft: "1.25em" }}>
      {items.map((o) => (
        <Text as="li" key={o.id} size={1}>
          <IntentLink intent="edit" params={{ id: o.id, type: o.type }}>
            {o.label}
          </IntentLink>{" "}
          <span style={{ opacity: 0.7 }}>({schema.get(o.type)?.title ?? o.type})</span>
        </Text>
      ))}
    </Stack>
  );
}

/**
 * What happened to the documents this one shows. Fresh drafts hold nothing but the published
 * text plus translations, so they can be published together; drafts that already had changes
 * are left for the editor.
 */
function ReferencedSummary({ refs, client }: { refs: RefsState; client: SanityClient }) {
  const [publish, setPublish] = useState<PublishState>({ state: "idle" });
  const clean = refs.outcomes.filter((o) => !o.hadDraft);
  const review = refs.outcomes.filter((o) => o.hadDraft);

  const publishAll = async () => {
    setPublish({ state: "running" });
    try {
      await client.action(
        clean.map((o) => ({
          actionType: "sanity.action.document.publish" as const,
          draftId: `drafts.${o.id}`,
          publishedId: o.id,
        })),
        { tag: "autopass.translate.publish" },
      );
      setPublish({ state: "done", count: clean.length });
    } catch (e) {
      setPublish({ state: "error", message: e instanceof Error ? e.message : String(e) });
    }
  };

  if (refs.error) {
    return (
      <Card tone="critical" padding={3} radius={2}>
        <Text size={1}>
          Dokumentene dette viser til ble ikke lagret, så ingen av dem er endret: {refs.error}
        </Text>
      </Card>
    );
  }

  return (
    <Card tone="transparent" border padding={3} radius={2}>
      <Stack gap={3}>
        <Text size={1} weight="semibold">
          {refs.outcomes.length
            ? `Også oversatt: ${refs.outcomes.length} dokumenter som vises her`
            : "Dokumentene som vises her hadde ingen felt å oversette"}
        </Text>
        {clean.length > 0 && <RefList items={clean} />}
        {review.length > 0 && (
          <Stack gap={2}>
            <Text size={1} muted>
              Disse hadde upubliserte endringer fra før. Se over og publiser dem selv:
            </Text>
            <RefList items={review} />
          </Stack>
        )}
        {refs.truncated && (
          <Text size={1} muted>
            Stoppet ved 60 dokumenter. Kjør «Oversett» på nytt for å ta resten.
          </Text>
        )}
        {refs.pages > 0 && (
          <Text size={1} muted>
            {refs.pages === 1 ? "1 side" : `${refs.pages} sider`} vises også her. Sider har ett
            dokument per språk og oversettes med «Oversett» på hver side.
          </Text>
        )}
        {clean.length > 0 && publish.state !== "done" && (
          <Flex>
            <Button
              tone="positive"
              mode="ghost"
              text={`Publiser ${clean.length === 1 ? "dokumentet" : `alle ${clean.length}`}`}
              loading={publish.state === "running"}
              onClick={publishAll}
            />
          </Flex>
        )}
        {publish.state === "done" && (
          <Text size={1}>
            {publish.count} dokumenter er publisert. Husk å publisere dette dokumentet også.
          </Text>
        )}
        {publish.state === "error" && <Text size={1}>Publiseringen feilet: {publish.message}</Text>}
      </Stack>
    </Card>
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
