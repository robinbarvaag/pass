import "@/styles/flow-web.css";
import { cachedSanity, type DynamicFetchOptions } from "@autopass/cms/live";
import { FLOW_QUERY } from "@autopass/cms/queries";
import type { Question, RoutingData, TaskId } from "@autopass/core/routing";
import {
  type InvoiceSender,
  InvoiceSenderPicker,
  Paragraph,
  type QuestionOption,
  bpsCompanies as uiBpsCompanies,
} from "@autopass/ui";
import { stegaClean } from "next-sanity";
import { localePath } from "@/lib/i18n";
import { ActorOutcome, loadActor } from "./outcome";
import { type FlowContent, projectStationIds, routingDataFor } from "./routing-data";
import {
  backHref,
  carryOf,
  hrefWith,
  PARAM,
  readParams,
  SUBMITTED_PARAM,
  stepNumbers,
  toParamValue,
  UNKNOWN,
  type Walk,
  walk,
} from "./state";
import { StepFrame, type StepSignal } from "./step-frame";
import {
  bpsCompanies,
  ChooseList,
  CompanyList,
  type FormTarget,
  InternalLink,
  PostcodeStep,
  RadioStep,
} from "./steps";
import { type FlowStrings, flowStrings } from "./strings";

export type TaskFlowProps = {
  task: TaskId;
  taskTitle: string;
  /** The task's slug in this locale; the wizard posts back to its own URL. */
  slug: string;
  locale: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
} & DynamicFetchOptions;

type Env = {
  s: FlowStrings;
  lang: string | undefined;
  locale: string;
  taskTitle: string;
  base: string;
  home: string;
  content: FlowContent | null;
  data: RoutingData;
};

/** S2–S4: a wizard on the task's own URL. resolveActor decides; this only renders its answer. */
export async function TaskFlow({
  task,
  taskTitle,
  slug,
  locale,
  searchParams,
  ...opts
}: TaskFlowProps) {
  const [raw, { data }] = await Promise.all([
    searchParams,
    cachedSanity({ query: FLOW_QUERY, params: { lang: locale }, ...opts }),
  ]);
  // Ids and colour keys are compared below, so stega markers must go (preview only).
  const content = data ? stegaClean(data) : null;
  const routing = routingDataFor(content);
  const w = walk(task, readParams(raw), routing);
  const { s, lang } = flowStrings(locale);
  const env: Env = {
    s,
    lang: lang === locale ? undefined : lang,
    locale,
    taskTitle,
    base: localePath(locale, slug),
    home: localePath(locale),
    content,
    data: routing,
  };

  const { result } = w;
  if (result.kind === "ask") return <AskPage env={env} w={w} question={result.question} />;
  if (result.kind === "choose") return <ChoosePage env={env} w={w} />;
  if (result.kind === "none") {
    if (
      result.reason === "invalidPostcode" ||
      result.reason === "unknownPostcode" ||
      result.reason === "poBox"
    ) {
      // Not a dead end: ask for the postcode again, with the reason as the error.
      const pc = w.steps.at(-1)?.value ?? "";
      const rewound: Walk = {
        ...w,
        steps: w.steps.slice(0, -1),
        result: { kind: "ask", question: "postcode", options: [] },
      };
      const error =
        result.reason === "invalidPostcode"
          ? s.postcodeErrors.invalidPostcode
          : result.reason === "poBox"
            ? s.postcodeErrors.poBox(pc)
            : s.postcodeErrors.unknownPostcode(pc);
      return <AskPage env={env} w={rewound} question="postcode" error={error} previous={pc} />;
    }
    return <DeadEndPage env={env} w={w} reason={result.reason} />;
  }

  const actor = await loadActor(result.actor, locale, opts);
  const outcome = actor ? (
    <ActorOutcome
      s={s}
      locale={locale}
      actor={actor}
      result={result}
      ctx={w.ctx}
      data={routing}
      changeHref={backHref(w, env.base, env.home)}
      agreementTask={taskLink(env, "brikke")}
    />
  ) : null;
  if (!outcome) return <DeadEndPage env={env} w={w} reason="unknownActor" />;

  const name = actor?.name ?? routing.actors[result.actor]?.name ?? result.actor;
  return (
    <StepFrame
      s={s}
      {...frameLang(env)}
      taskTitle={taskTitle}
      signal={{ ...stepNumbers(w), done: true }}
      back={back(env, w)}
      title={s.card.title(name)}
    >
      {outcome}
    </StepFrame>
  );
}

function frameLang(env: Env): { lang?: string } {
  return env.lang ? { lang: env.lang } : {};
}

function back(env: Env, w: Walk) {
  const last = w.steps.at(-1);
  return {
    href: backHref(w, env.base, env.home),
    label: last?.question === "postcode" ? env.s.changePostcode(last.value) : env.s.back,
  };
}

function target(env: Env, w: Walk): FormTarget {
  const carry = carryOf(w.steps, w.heavy);
  // Names the question, so a submit with no answer comes back with an error (see state.ts).
  if (w.result.kind === "ask") carry[SUBMITTED_PARAM] = PARAM[w.result.question];
  return { action: env.base, carry };
}

function taskLink(env: Env, task: TaskId) {
  const t = env.content?.tasks.find((x) => x.engineTask === task);
  const slug = stegaClean(t?.slug);
  if (!t || !slug) return null;
  const language = stegaClean(t.language);
  return {
    href: localePath(typeof language === "string" ? language : env.locale, slug),
    title: t.title ?? slug,
  };
}

function actorName(env: Env, id: string): string {
  return env.content?.actors.find((a) => a.actorId === id)?.name ?? env.data.actors[id]?.name ?? id;
}

// --- ask -------------------------------------------------------------------------------------

function AskPage({
  env,
  w,
  question,
  error,
  previous,
}: {
  env: Env;
  w: Walk;
  question: Question;
  error?: string;
  previous?: string;
}) {
  const { s } = env;
  const text = s.questions[question];
  const signal: StepSignal = stepNumbers(w);
  const frame = {
    s,
    ...frameLang(env),
    taskTitle: env.taskTitle,
    signal,
    back: back(env, w),
  };
  const result = w.result.kind === "ask" ? w.result : null;
  const options = result?.question === question ? result.options : [];
  const invalid = w.invalid === question ? s.chooseOne : undefined;

  if (question === "postcode") {
    const lead =
      w.task === "finn-bps"
        ? s.postcodeLead["finn-bps"]
        : w.task === "fritak"
          ? s.postcodeLead.fritak
          : s.postcodeLead.other;
    return (
      <StepFrame {...frame} title={text.title} lead={lead}>
        <PostcodeStep
          s={s}
          target={target(env, w)}
          error={error ?? (w.invalid === "postcode" ? s.postcodeErrors.invalidPostcode : undefined)}
          defaultValue={previous}
        />
      </StepFrame>
    );
  }

  if (question === "invoiceSender") {
    // S4 (Faktura.dc.html): logo tiles for the toll companies, chips for issuers, and the
    // question as the h1 inside the fieldset legend.
    const localLogos = uiBpsCompanies("/brand/bps");
    const senders: InvoiceSender[] = options.flatMap((id) => {
      const kind = env.data.actors[id]?.kind;
      if (!kind) return [];
      const doc = env.content?.actors.find((a) => a.actorId === id);
      const logo = doc?.logo?.url
        ? `${doc.logo.url}?h=48`
        : kind === "bps"
          ? localLogos.find((c) => c.id === id)?.logoSrc
          : undefined;
      return [
        {
          id,
          name: actorName(env, id),
          kind: kind === "epass24" ? "foreign" : kind,
          ...(logo ? { logo } : {}),
        },
      ];
    });
    const { action, carry } = target(env, w);
    return (
      <StepFrame {...frame}>
        <InvoiceSenderPicker
          senders={senders}
          action={action}
          carry={carry}
          unknownValue={UNKNOWN}
          {...(invalid ? { error: invalid } : {})}
          labels={{
            question: text.title,
            hint: text.hint ?? "",
            bps: s.senderGroups.bps,
            issuer: s.senderGroups.issuer,
            other: s.senderGroups.epass24,
            unknown: s.unknown,
            unknownDescription: s.options.unknownSender,
            submit: s.next,
          }}
        />
      </StepFrame>
    );
  }

  let choices: QuestionOption[] = optionsFor(env, w, question, options);
  if (question === "station" && !choices.length) {
    return <DeadEndPage env={env} w={w} reason="noStations" />;
  }
  if (question === "fritakType") {
    choices = [
      ...choices,
      { value: UNKNOWN, label: s.unknown, description: s.options.unknownFritak },
    ];
  }
  const hint =
    question === "kommune" && w.ctx.postcode
      ? `${text.hint ?? ""} (${w.ctx.postcode} ${env.data.postcodes[w.ctx.postcode]?.place ?? ""})`
      : text.hint;

  return (
    <StepFrame {...frame} title={text.title}>
      <RadioStep
        s={s}
        target={target(env, w)}
        name={PARAM[question]}
        question={text.title}
        hint={hint}
        options={choices}
        error={invalid}
      />
    </StepFrame>
  );
}

function optionsFor(env: Env, w: Walk, question: Question, options: string[]): QuestionOption[] {
  const { s, data, content } = env;
  switch (question) {
    case "kommune":
      return options.map((nr) => ({ value: nr, label: data.kommuner[nr]?.name ?? nr }));
    case "hasAgreement":
      return options.map((o) => ({
        value: toParamValue(question, o),
        label: o === "yes" ? s.options.yes : o === "no" ? s.options.no : s.unknown,
      }));
    case "vehicleOrigin":
      return options.map((o) => {
        const value = toParamValue(question, o);
        return { value, label: value === "utenlandsk" ? s.options.utenlandsk : s.options.norsk };
      });
    case "issuer":
      return options.map((id) => {
        const note = content?.actors.find((a) => a.actorId === id)?.note;
        return { value: id, label: actorName(env, id), ...(note ? { description: note } : {}) };
      });
    case "station": {
      // For a fritak type, only the projects Sanity lists under that type.
      const fritakId = w.ctx.fritakType;
      const allowed =
        w.task === "fritak" && typeof fritakId === "string" && fritakId !== "unknown"
          ? new Set(projectStationIds(content, fritakId))
          : null;
      return options
        .filter((id) => !allowed || allowed.has(id))
        .map((id) => ({ value: id, label: data.stations[id]?.name ?? id }))
        .sort((a, b) => a.label.localeCompare(b.label, "nb"));
    }
    case "fritakType": {
      const order = (content?.fritakTypes ?? []).map((f) => f.fritakId);
      const rank = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length);
      return [...options]
        .sort((a, b) => rank(a) - rank(b))
        .map((id) => {
          const doc = content?.fritakTypes.find((f) => f.fritakId === id);
          return {
            value: id,
            label: doc?.title ?? id,
            ...(doc?.description ? { description: doc.description } : {}),
          };
        });
    }
    default:
      return options.map((o) => ({ value: o, label: o }));
  }
}

// --- choose ----------------------------------------------------------------------------------

function ChoosePage({ env, w }: { env: Env; w: Walk }) {
  const { s } = env;
  if (w.result.kind !== "choose") return null;
  const { reason, actors } = w.result;
  const copy = s.choose[reason];
  const items = actors.map((id) => {
    const doc = env.content?.actors.find((a) => a.actorId === id);
    return {
      id,
      name: actorName(env, id),
      note: doc?.note ?? null,
      href: stegaClean(doc?.agreementUrl ?? doc?.url) ?? null,
    };
  });
  const heavy = reason === "heavyVehicleTagRequired";
  const toggle = {
    href: hrefWith(env.base, carryOf(w.steps, heavy ? undefined : true)),
    label: heavy ? s.choose.allIssuers : s.choose.heavyFilter,
  };

  return (
    <StepFrame
      s={s}
      {...frameLang(env)}
      taskTitle={env.taskTitle}
      signal={{ ...stepNumbers(w), done: true }}
      back={back(env, w)}
      title={copy.title}
      lead={copy.lead}
    >
      <ChooseList s={s} items={items} />
      <Paragraph>
        <InternalLink href={toggle.href}>{toggle.label}</InternalLink>
      </Paragraph>
    </StepFrame>
  );
}

// --- dead ends -------------------------------------------------------------------------------

function DeadEndPage({
  env,
  w,
  reason,
}: {
  env: Env;
  w: Walk;
  reason: keyof FlowStrings["deadEnds"];
}) {
  const { s } = env;
  const copy = s.deadEnds[reason];
  const { current } = stepNumbers(w);
  const back_ = back(env, w);
  return (
    <StepFrame
      s={s}
      {...frameLang(env)}
      taskTitle={env.taskTitle}
      signal={{ current, total: current }}
      back={back_}
      title={copy.title}
      lead={copy.body}
    >
      {reason === "svalbard" ? (
        <Paragraph>
          <InternalLink href={back_.href}>{s.tryAgain}</InternalLink>
        </Paragraph>
      ) : (
        <CompanyList heading={s.bpsListHeading} companies={bpsCompanies(env.content)} />
      )}
    </StepFrame>
  );
}
