"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { urlLeadsSalva } from "@/lib/filtros-salvos";

/** "← Voltar para Leads" que reabre a lista com os últimos filtros usados. */
export default function VoltarLeads() {
  const [href, setHref] = useState("/leads");
  useEffect(() => setHref(urlLeadsSalva()), []);
  return (
    <Link href={href} className="btn-ghost">
      ← Voltar para Leads
    </Link>
  );
}
