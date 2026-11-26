import { headers } from "next/headers";
import { isClinicStaff } from "@/lib/clinic-auth";
import { Brand } from "../ui/shared";
import Manager from "./manager";
export const dynamic = "force-dynamic";
export default async function Consultorio() {
  const authorized = isClinicStaff(await headers());
  return (
    <main className="admin">
      <Brand />
      <h1>Agenda del consultorio</h1>
      {authorized ? (
        <Manager />
      ) : (
        <p>Acceso exclusivo del consultorio.</p>
      )}
    </main>
  );
}
