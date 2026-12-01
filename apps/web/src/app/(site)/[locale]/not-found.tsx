import { Heading, Link, Paragraph } from "@autopass/ui";
import NextLink from "next/link";

export default function NotFound() {
  return (
    <div className="site-container">
      <div className="site-article">
        <Heading level={1} data-size="lg">
          Vi fant ikke siden
        </Heading>
        <Paragraph>
          Siden kan være flyttet etter at autopass.no ble fornyet.{" "}
          <Link asChild>
            <NextLink href="/">Gå til forsiden</NextLink>
          </Link>{" "}
          og velg hva du skal gjøre.
        </Paragraph>
      </div>
    </div>
  );
}
