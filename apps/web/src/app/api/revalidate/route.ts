import { CONTENT_TAG } from "@autopass/cms/live";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

// Sanity GROQ webhook (on create/update/delete) → expire all cached Sanity reads.
// Replaces <SanityLive> for public visitors, whose browsers never talk to Sanity.
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return new NextResponse("Webhook er ikke satt opp", { status: 501 });

  const { isValidSignature, body } = await parseBody<{ _type?: string }>(request, secret, true);
  if (!isValidSignature) return new NextResponse("Ugyldig signatur", { status: 401 });

  revalidateTag(CONTENT_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: true, type: body?._type ?? null });
}
