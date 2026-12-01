import { eq } from "drizzle-orm";
import { exigirSessao } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import PerfilForm from "./PerfilForm";

export default async function PerfilPage() {
  const s = await exigirSessao();
  const [u] = await db
    .select({ nome: schema.usuario.nome, email: schema.usuario.email })
    .from(schema.usuario)
    .where(eq(schema.usuario.id, s.sub))
    .limit(1);

  return (
    <>
      <div className="page-head">
        <h2>Meu perfil</h2>
      </div>
      <PerfilForm nome={u?.nome ?? s.nome} email={u?.email ?? s.email} />
    </>
  );
}
