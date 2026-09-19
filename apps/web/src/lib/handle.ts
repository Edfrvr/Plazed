/**
 * Business links are plazed.store/@username (decision D8). The @ is part of the
 * URL segment, so a link without it is not a business page.
 */
export function businessLink(username: string): string {
  return `https://plazed.store/@${username}`;
}

export function usernameFrom(handle: string): string | null {
  const decoded = decodeURIComponent(handle);
  return decoded.startsWith("@") && decoded.length > 1 ? decoded.slice(1) : null;
}
