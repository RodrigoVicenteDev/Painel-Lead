"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const itens = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/leads", label: "Leads" },
  { href: "/quentes", label: "Quentes" },
  { href: "/agenda", label: "Agenda" },
  { href: "/templates", label: "Templates" },
  { href: "/links", label: "Links" },
];

export default function Nav({ agendaPendentes }: { agendaPendentes: number }) {
  const path = usePathname();
  return (
    <nav className="nav">
      {itens.map((i) => (
        <Link key={i.href} href={i.href} className={path.startsWith(i.href) ? "active" : ""}>
          {i.label}
          {i.href === "/agenda" && agendaPendentes > 0 && (
            <span className="nav-count" title="Retornos de hoje e atrasados">
              {agendaPendentes}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
