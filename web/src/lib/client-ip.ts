/** The caller's address. Vercel overwrites x-forwarded-for, so it cannot be set from outside. */
export function clientIp(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "anon";
}
