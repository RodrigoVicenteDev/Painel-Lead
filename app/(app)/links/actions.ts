"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { exigirSessao } from "@/lib/auth";

export type Resultado = { ok?: boolean; erro?: string } | undefined;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function salvarLink(_p: Resultado, fd: FormData): Promise<Resultado> {
  await exigirSessao();
  const id = String(fd.get("id") ?? "");
  const titulo = String(fd.get("titulo") ?? "").trim();
  let url = String(fd.get("url") ?? "").trim();
  const categoria = String(fd.get("categoria") ?? "").trim() || "Geral";
  const descricao = String(fd.get("descricao") ?? "").trim() || null;
  if (!titulo) return { erro: "Dê um título ao link." };
  if (!url) return { erro: "Informe a URL." };
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    new URL(url);
  } catch {
    return { erro: "URL inválida." };
  }

  const dados = { titulo, url, categoria, descricao };
  if (id) {
    if (!UUID.test(id)) return { erro: "Link inválido." };
    await db.update(schema.link).set(dados).where(eq(schema.link.id, id));
  } else {
    await db.insert(schema.link).values(dados);
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function excluirLink(id: string): Promise<Resultado> {
  await exigirSessao();
  if (!UUID.test(id)) return { erro: "Link inválido." };
  await db.delete(schema.link).where(eq(schema.link.id, id));
  revalidatePath("/", "layout");
  return { ok: true };
}
