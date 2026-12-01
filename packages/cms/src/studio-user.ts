import "server-only";
import { apiVersion, projectId } from "./env";

export type StudioUser = { id: string; roles: string[] };

/** Roles that may write drafts. Viewers can open the Studio but not change content. */
const WRITE_ROLES = new Set(["administrator", "editor", "developer", "contributor"]);

/**
 * Check a Studio user's token against Sanity and require a role that can write drafts.
 * Used by server routes the Studio calls (e.g. /api/translate), so a leaked URL is not enough.
 * Returns null for anything but a valid project member with write access.
 */
export async function verifyStudioEditor(token: string): Promise<StudioUser | null> {
  const response = await fetch(`https://${projectId}.api.sanity.io/v${apiVersion}/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!response.ok) return null;
  const user = (await response.json()) as { id?: string; roles?: { name?: string }[] };
  const roles = (user.roles ?? []).flatMap((r) => (r.name ? [r.name] : []));
  if (!user.id || !roles.some((r) => WRITE_ROLES.has(r))) return null;
  return { id: user.id, roles };
}
