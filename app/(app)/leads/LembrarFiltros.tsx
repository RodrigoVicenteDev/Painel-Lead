"use client";

import { useEffect } from "react";
import { salvarFiltrosLeads } from "@/lib/filtros-salvos";

/** Guarda a query string atual da lista (filtros, página, lista/kanban). */
export default function LembrarFiltros({ qs }: { qs: string }) {
  useEffect(() => {
    salvarFiltrosLeads(qs);
  }, [qs]);
  return null;
}
