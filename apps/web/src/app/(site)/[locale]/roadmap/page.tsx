import { BASE_LANGUAGE } from "@autopass/cms/languages";
import {
  Heading,
  PageHeader,
  PageLayout,
  Paragraph,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Tag,
} from "@autopass/ui";
import type { Metadata } from "next";
import { type RoadmapSection, SECTIONS, STATUS_LABEL, type Status, UPDATED } from "@/roadmap/data";
import "@/styles/roadmap.css";

// Prototype-only status page: what is built and what remains against docs/PLAN.md.
// Not linked from the menu; the whole site is password-gated and noindex.

export const metadata: Metadata = {
  title: "Roadmap – prototype",
  robots: { index: false, follow: false },
};

const STATUS_COLOR: Record<Status, "success" | "warning" | "info" | "neutral"> = {
  done: "success",
  partial: "warning",
  "in-progress": "info",
  todo: "neutral",
  out: "neutral",
};

const dateLabel = new Intl.DateTimeFormat("nb-NO", { dateStyle: "long" }).format(
  new Date(`${UPDATED}T12:00:00Z`),
);

function counts() {
  const all = SECTIONS.filter((s) => s.id !== "neste").flatMap((s) => s.items);
  const by = (status: Status) => all.filter((i) => i.status === status).length;
  return { total: all.length, done: by("done"), open: all.length - by("done") - by("out") };
}

function SectionTable({ section }: { section: RoadmapSection }) {
  const headingId = `roadmap-${section.id}`;
  return (
    <section className="roadmap-section" aria-labelledby={headingId}>
      <Heading level={2} data-size="md" id={headingId}>
        {section.title}
      </Heading>
      <Paragraph>{section.intro}</Paragraph>
      {/* Scrolls sideways on narrow screens instead of squeezing the columns (WCAG 1.4.10). */}
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be reachable by keyboard */}
      <section className="roadmap-scroll" aria-labelledby={headingId} tabIndex={0}>
        <Table className="roadmap-table" data-size="sm" zebra>
          <TableHead>
            <TableRow>
              <TableHeaderCell scope="col">Id</TableHeaderCell>
              <TableHeaderCell scope="col">Hva</TableHeaderCell>
              <TableHeaderCell scope="col">Status</TableHeaderCell>
              <TableHeaderCell scope="col">Kommentar</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {section.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="roadmap-id">{item.id}</TableCell>
                <TableHeaderCell scope="row" className="roadmap-what">
                  {item.what}
                </TableHeaderCell>
                <TableCell>
                  <Tag data-color={STATUS_COLOR[item.status]} data-size="sm">
                    {STATUS_LABEL[item.status]}
                  </Tag>
                </TableCell>
                <TableCell>{item.note}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </section>
  );
}

export default async function RoadmapPage({ params }: PageProps<"/[locale]/roadmap">) {
  const { locale } = await params;
  const { total, done, open } = counts();
  return (
    <PageLayout
      width="wide"
      // The roadmap is only written in bokmål (WCAG 3.1.2).
      lang={locale === BASE_LANGUAGE ? undefined : BASE_LANGUAGE}
      header={
        <PageHeader
          eyebrow="Prototype"
          title="Roadmap"
          lead="Hva som er bygget i prototypen av nye autopass.no, og hva som gjenstår, målt mot planen."
          meta={
            <Paragraph data-size="sm">
              Oppdatert {dateLabel}. {done} av {total} punkter er ferdige, {open} er delvis ferdige,
              pågår eller gjenstår.
            </Paragraph>
          }
        />
      }
    >
      <div className="roadmap">
        {SECTIONS.map((section) => (
          <SectionTable key={section.id} section={section} />
        ))}
      </div>
    </PageLayout>
  );
}
