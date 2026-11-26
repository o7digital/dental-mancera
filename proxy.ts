import { NextRequest, NextResponse } from "next/server";
import { isClinicStaff } from "./lib/clinic-auth";

export function proxy(request: NextRequest) {
  if (isClinicStaff(request.headers)) return NextResponse.next();
  const configured = !!process.env.CLINIC_ADMIN_PASSWORD && process.env.CLINIC_ADMIN_PASSWORD.length >= 16;
  return new NextResponse("Acceso exclusivo del consultorio.", {
    status: configured ? 401 : 403,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "private, no-store",
      ...(configured ? { "WWW-Authenticate": 'Basic realm="Dental Mancera", charset="UTF-8"' } : {}),
    },
  });
}

export const config = { matcher: ["/consultorio/:path*"] };
