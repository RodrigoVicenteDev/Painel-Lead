import Link from "next/link";
import Importador from "./Importador";

export default function ImportarPage() {
  return (
    <>
      <div style={{ margin: "18px 0 0" }}>
        <Link href="/leads" className="btn-ghost">
          ← Voltar para Leads
        </Link>
      </div>
      <div className="page-head">
        <h2>Importar planilha</h2>
      </div>
      <Importador />
    </>
  );
}
