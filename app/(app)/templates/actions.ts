"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { exigirSessao } from "@/lib/auth";

export type Resultado = { ok?: boolean; erro?: string } | undefined;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function salvarTemplate(_p: Resultado, fd: FormData): Promise<Resultado> {
  await exigirSessao();
  const id = String(fd.get("id") ?? "");
  const titulo = String(fd.get("titulo") ?? "").trim();
  const canal = String(fd.get("canal") ?? "");
  const assunto = String(fd.get("assunto") ?? "").trim() || null;
  const conteudo = String(fd.get("conteudo") ?? "").trim();
  if (!titulo) return { erro: "Dê um título ao template." };
  if (canal !== "whatsapp" && canal !== "email") return { erro: "Escolha o canal." };
  if (!conteudo) return { erro: "Escreva o conteúdo." };

  const dados = { titulo, canal: canal as "whatsapp" | "email", assunto: canal === "email" ? assunto : null, conteudo };
  if (id) {
    if (!UUID.test(id)) return { erro: "Template inválido." };
    await db.update(schema.template).set(dados).where(eq(schema.template.id, id));
  } else {
    await db.insert(schema.template).values(dados);
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function excluirTemplate(id: string): Promise<Resultado> {
  await exigirSessao();
  if (!UUID.test(id)) return { erro: "Template inválido." };
  await db.delete(schema.template).where(eq(schema.template.id, id));
  revalidatePath("/", "layout");
  return { ok: true };
}
