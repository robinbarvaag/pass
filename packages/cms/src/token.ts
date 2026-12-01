import "server-only";

const token = process.env.SANITY_API_READ_TOKEN;
if (!token) {
  throw new Error(
    "Mangler miljøvariabel SANITY_API_READ_TOKEN. Legg den i .env.local i rotmappen.",
  );
}

// Sent to the browser as browserToken during draft mode, so it must be a Viewer token.
export const readToken: string = token;
