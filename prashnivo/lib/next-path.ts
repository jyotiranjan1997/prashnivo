/** Only paths inside this site are allowed, so a link cannot send people elsewhere after login. */
export function safeNext(next: unknown) {
  return typeof next === "string" && /^\/(?![/\\])[\w\-./?=&%#+*]*$/.test(next) ? next : "/dashboard";
}
