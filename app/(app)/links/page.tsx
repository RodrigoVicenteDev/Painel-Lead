import { asc } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import LinksManager from "./LinksManager";

export default async function LinksPage() {
  const links = await db.select().from(schema.link).orderBy(asc(schema.link.categoria), asc(schema.link.titulo));
  return <LinksManager links={links} />;
}
