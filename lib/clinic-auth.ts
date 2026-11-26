import { createHash, timingSafeEqual } from "node:crypto";

// Vercel does not provide the authenticated Sites headers. Verify credentials
// here and in every agenda endpoint; leave access closed until configured.
export function isClinicStaff(headers: Pick<Headers, "get">) {
  const password = process.env.CLINIC_ADMIN_PASSWORD;
  if (!password || password.length < 16) return false;
  const authorization = headers.get("authorization");
  if (!authorization?.startsWith("Basic ")) return false;
  const supplied = Buffer.from(authorization.slice(6), "base64").toString("utf8");
  const expected = `${process.env.CLINIC_ADMIN_USERNAME || "consultorio"}:${password}`;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(supplied), hash(expected));
}
