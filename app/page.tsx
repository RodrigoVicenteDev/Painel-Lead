import { redirect } from "next/navigation";
import { obterSessao } from "@/lib/auth";

export default async function Home() {
  const s = await obterSessao();
  redirect(s ? "/dashboard" : "/login");
}
