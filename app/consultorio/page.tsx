import { getChatGPTUser, chatGPTSignInPath } from "../chatgpt-auth";
import { env } from "cloudflare:workers";
import { Brand } from "../ui/shared";
import Manager from "./manager";
export const dynamic = "force-dynamic";
export default async function Consultorio() {
  const user = await getChatGPTUser();
  const email = (env as Cloudflare.Env & { CLINIC_ADMIN_EMAIL?: string })
    .CLINIC_ADMIN_EMAIL;
  return (
    <main className="admin">
      <Brand />
      <h1>Agenda del consultorio</h1>
      {!user ? (
        <section className="admin-panel">
          <p>
            Inicia sesión con la cuenta autorizada para gestionar las citas.
          </p>
          <a
            style={{ marginTop: 15 }}
            className="btn primary"
            href={chatGPTSignInPath("/consultorio")}
            target="_top"
          >
            Iniciar sesión
          </a>
        </section>
      ) : !email || user.email.toLowerCase() !== email.toLowerCase() ? (
        <p>Esta cuenta no tiene acceso a la agenda.</p>
      ) : (
        <Manager />
      )}
    </main>
  );
}
