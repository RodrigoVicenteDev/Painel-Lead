import { asc } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import TemplatesManager from "./TemplatesManager";

export default async function TemplatesPage() {
  const templates = await db.select().from(schema.template).orderBy(asc(schema.template.canal), asc(schema.template.titulo));
  return <TemplatesManager templates={templates} />;
}
