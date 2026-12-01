import { Badge, Box, Card, Container, Flex, Grid, Heading, Stack, Text } from "@sanity/ui";
import { useEffect, useMemo, useState } from "react";
import { catchError, of } from "rxjs";
import { useCurrentUser, useDocumentStore } from "sanity";
import { IntentLink } from "sanity/router";
import { apiVersion } from "../../env";
import { LOCALES } from "../../languages";

type Item = { _id: string; _type: string; title: string | null };
type Overview = {
  notReviewedCount: number;
  notReviewed: Item[];
  missingLangs: (Item & { langs: string[] | null })[];
  bpsWithoutLogo: Item[];
  unverifiedFritak: Item[];
  counts: { tasks: number; pages: number; actors: number; rules: number };
};

const PUBLISHED_ONLY = `!(_id in path("drafts.**")) && !(_id in path("versions.**"))`;
const NOT_REVIEWED = `_type in ["page", "actor", "rule", "fritakType"] && ${PUBLISHED_ONLY}
    && (!defined(reviewedAt) || reviewedAt < $cutoff)`;
const TITLE = `coalesce(title[language == "nb"][0].value, title, name, _id)`;

// One query, one listener for the whole screen (never one per row).
const FETCH = `{
  "notReviewedCount": count(*[${NOT_REVIEWED}]),
  "notReviewed": *[${NOT_REVIEWED}] | order(_type asc)[0...12]{_id, _type, "title": ${TITLE}},
  "missingLangs": *[_type in ["task", "fritakType"] && ${PUBLISHED_ONLY}
    && count(title[defined(value) && value != ""]) < $langCount]{_id, _type, "title": ${TITLE}, "langs": title[defined(value)].language},
  "bpsWithoutLogo": *[_type == "actor" && kind == "bps" && !defined(logo.asset)
    && ${PUBLISHED_ONLY}]{_id, _type, "title": name},
  "unverifiedFritak": *[_type == "fritakType" && basisVerified != true
    && ${PUBLISHED_ONLY}]{_id, _type, "title": ${TITLE}},
  "counts": {
    "tasks": count(*[_type == "task" && ${PUBLISHED_ONLY}]),
    "pages": count(*[_type == "page" && ${PUBLISHED_ONLY}]),
    "actors": count(*[_type == "actor" && ${PUBLISHED_ONLY}]),
    "rules": count(*[_type == "rule" && ${PUBLISHED_ONLY}])
  }
}`;
const LISTEN = `*[_type in ["task", "page", "actor", "rule", "fritakType"]]`;

const TYPE_LABEL: Record<string, string> = {
  page: "Referanseside",
  actor: "Selskap",
  rule: "Regel",
  fritakType: "Fritakstype",
  task: "Oppgave",
};

function sixMonthsAgo(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 6);
  return d.toISOString().slice(0, 10);
}

function Section({
  id,
  title,
  description,
  items,
  empty,
  badge,
  total,
}: {
  id: string;
  title: string;
  description: string;
  items: Item[];
  empty: string;
  badge?: (item: Item) => string | null;
  /** Real count when items is a truncated list. */
  total?: number;
}) {
  const count = total ?? items.length;
  return (
    <Card as="section" aria-labelledby={id} padding={4} radius={3} border>
      <Stack gap={4}>
        <Stack gap={2}>
          <Heading as="h2" id={id} size={1}>
            {title} ({count > items.length ? `viser ${items.length} av ${count}` : count})
          </Heading>
          <Text size={1} muted>
            {description}
          </Text>
        </Stack>
        {items.length === 0 ? (
          <Text size={1}>{empty}</Text>
        ) : (
          <Stack as="ul" gap={2} style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {items.map((item) => (
              <li key={item._id}>
                <Flex gap={2} align="center" wrap="wrap">
                  <Text size={1}>
                    <IntentLink intent="edit" params={{ id: item._id, type: item._type }}>
                      {item.title ?? item._id}
                    </IntentLink>
                  </Text>
                  <Badge tone="default">{TYPE_LABEL[item._type] ?? item._type}</Badge>
                  {badge?.(item) ? <Badge tone="caution">{badge(item)}</Badge> : null}
                </Flex>
              </li>
            ))}
          </Stack>
        )}
      </Stack>
    </Card>
  );
}

export function StartTool() {
  const store = useDocumentStore();
  const user = useCurrentUser();
  const [data, setData] = useState<Overview | null>(null);
  const [failed, setFailed] = useState(false);

  const overview$ = useMemo(
    () =>
      store.listenQuery(
        { fetch: FETCH, listen: LISTEN },
        { cutoff: sixMonthsAgo(), langCount: LOCALES.length },
        { apiVersion, tag: "autopass.start" },
      ),
    [store],
  );

  useEffect(() => {
    const sub = overview$
      .pipe(
        catchError(() => {
          setFailed(true);
          return of(null);
        }),
      )
      .subscribe((result) => {
        if (result) setData(result as Overview);
      });
    return () => sub.unsubscribe();
  }, [overview$]);

  const firstName = user?.name?.split(" ")[0];

  return (
    <Box padding={[3, 4, 5]} overflow="auto" style={{ height: "100%" }}>
      <Container width={3}>
        <Stack gap={5}>
          <Stack gap={3}>
            <Heading as="h1" size={3}>
              {firstName ? `Hei, ${firstName}` : "Start"}
            </Heading>
            <Text muted>Dette trenger oppfølging. Listene oppdateres mens du jobber.</Text>
          </Stack>

          {failed ? (
            <Card tone="critical" padding={4} radius={3} role="alert">
              <Text>Kunne ikke hente oversikten. Last siden på nytt.</Text>
            </Card>
          ) : null}

          {data === null && !failed ? (
            <Text muted aria-live="polite">
              Henter oversikt …
            </Text>
          ) : null}

          {data ? (
            <>
              {/* A list of cards, not a <dl>: dt/dd must be direct children of dl (WCAG 1.3.1). */}
              <Grid
                gap={3}
                gridTemplateColumns={[2, 2, 4]}
                as="ul"
                style={{ margin: 0, padding: 0, listStyle: "none" }}
              >
                {(
                  [
                    ["Oppgaver", data.counts.tasks],
                    ["Referansesider", data.counts.pages],
                    ["Selskaper", data.counts.actors],
                    ["Regler og fakta", data.counts.rules],
                  ] as const
                ).map(([label, count]) => (
                  <Card key={label} as="li" padding={4} radius={3} tone="primary">
                    <Stack gap={3}>
                      <Text size={4} weight="semibold">
                        {count}
                      </Text>
                      <Text size={1} muted>
                        {label}
                      </Text>
                    </Stack>
                  </Card>
                ))}
              </Grid>

              <Section
                id="start-review"
                title="Ikke kontrollert siste 6 måneder"
                description="Brukerne ser datoen for siste kontroll. Sjekk innholdet og sett ny dato."
                items={data.notReviewed}
                total={data.notReviewedCount}
                empty="Alt er kontrollert."
              />
              <Section
                id="start-langs"
                title="Mangler oversettelse"
                description={`Alt lanseringsinnhold skal finnes på alle ${LOCALES.length} språk (K26).`}
                items={data.missingLangs}
                empty="Alle oppgaver og fritakstyper er oversatt."
                badge={(item) => {
                  const langs = (item as Item & { langs: string[] | null }).langs ?? [];
                  const missing = LOCALES.filter((l) => !langs.includes(l));
                  return missing.length ? `Mangler ${missing.join(", ")}` : null;
                }}
              />
              <Section
                id="start-logo"
                title="Bompengeselskap uten logo"
                description="Logoen vises i toppen av selskapskortet. Krever tillatelse fra selskapet."
                items={data.bpsWithoutLogo}
                empty="Alle bompengeselskap har logo."
              />
              <Section
                id="start-fritak"
                title="Fritak med ubekreftet ruting"
                description="Brukere kan bli sendt til feil selskap til bompengeselskapene har bekreftet."
                items={data.unverifiedFritak}
                empty="All ruting er bekreftet."
              />
            </>
          ) : null}
        </Stack>
      </Container>
    </Box>
  );
}
