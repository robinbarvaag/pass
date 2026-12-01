// Simple password gate for the public prototype deployment (Vercel Hobby cannot protect the
// production domain). Active only when SITE_PASSWORD is set; locally it is usually unset.
// HTTP Basic auth: the browser asks once per session, any username is accepted.

const REALM = "autopass-prototype";

async function sha256(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

// Compare fixed-length digests without an early exit, so timing does not leak the password.
function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

export function passwordFromAuthHeader(header: string | null): string | null {
  if (!header?.startsWith("Basic ")) return null;
  try {
    const decoded = atob(header.slice(6).trim());
    const colon = decoded.indexOf(":");
    return colon === -1 ? null : decoded.slice(colon + 1);
  } catch {
    return null;
  }
}

export async function isAuthorized(header: string | null, password: string): Promise<boolean> {
  const given = passwordFromAuthHeader(header);
  if (given === null) return false;
  return equalBytes(await sha256(given), await sha256(password));
}

export function unauthorizedResponse(): Response {
  return new Response("Passord kreves for denne prototypen.", {
    status: 401,
    headers: {
      "WWW-Authenticate": `Basic realm="${REALM}", charset="UTF-8"`,
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
