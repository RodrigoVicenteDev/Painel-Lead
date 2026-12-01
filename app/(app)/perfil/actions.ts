"use server";

import { revalidatePath } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, schema } from "@/lib/db";
import { criarSessao, exigirSessao } from "@/lib/auth";

export type Resultado = { ok?: string; erro?: string };

export async function atualizarPerfil(_prev: Resultado | undefined, formData: FormData): Promise<Resultado> {
  const s = await exigirSessao();
  const nome = String(formData.get("nome") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!nome || !email) return { erro: "Informe nome e e-mail." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { erro: "E-mail inválido." };

  const [existe] = await db
    .select({ id: schema.usuario.id })
    .from(schema.usuario)
    .where(and(eq(schema.usuario.email, email), ne(schema.usuario.id, s.sub)))
    .limit(1);
  if (existe) return { erro: "Já existe um usuário com esse e-mail." };

  await db.update(schema.usuario).set({ nome, email }).where(eq(schema.usuario.id, s.sub));
  // renova o cookie para o nome/e-mail novos aparecerem no topo e nos templates ({{meu_nome}})
  await criarSessao({ sub: s.sub, nome, email });
  revalidatePath("/", "layout");
  return { ok: "Perfil atualizado." };
}

export async function alterarSenha(_prev: Resultado | undefined, formData: FormData): Promise<Resultado> {
  const s = await exigirSessao();
  const atual = String(formData.get("atual") || "");
  const nova = String(formData.get("nova") || "");
  const confirma = String(formData.get("confirma") || "");
  if (!atual || !nova) return { erro: "Preencha todos os campos." };
  if (nova.length < 6) return { erro: "A nova senha precisa ter ao menos 6 caracteres." };
  if (nova !== confirma) return { erro: "A confirmação não confere." };

  const [u] = await db.select().from(schema.usuario).where(eq(schema.usuario.id, s.sub)).limit(1);
  if (!u) return { erro: "Usuário não encontrado." };

  const ok = await bcrypt.compare(atual, u.senhaHash);
  if (!ok) return { erro: "Senha atual incorreta." };

  const senhaHash = await bcrypt.hash(nova, 10);
  await db.update(schema.usuario).set({ senhaHash }).where(eq(schema.usuario.id, s.sub));
  return { ok: "Senha alterada." };
}
