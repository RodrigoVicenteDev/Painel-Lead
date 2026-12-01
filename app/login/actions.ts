"use server";

import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { criarSessao } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function entrar(_prev: string | undefined, formData: FormData): Promise<string | undefined> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const senha = String(formData.get("senha") || "");
  if (!email || !senha) return "Informe e-mail e senha.";

  const [u] = await db.select().from(schema.usuario).where(eq(schema.usuario.email, email)).limit(1);
  if (!u || !u.ativo) return "E-mail ou senha inválidos.";

  const ok = await bcrypt.compare(senha, u.senhaHash);
  if (!ok) return "E-mail ou senha inválidos.";

  await criarSessao({ sub: u.id, nome: u.nome, email: u.email });
  redirect("/dashboard");
}
