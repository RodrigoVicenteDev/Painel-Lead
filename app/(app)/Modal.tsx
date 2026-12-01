"use client";

import { useEffect } from "react";

// Modal padrão (mesmo comportamento do PainelLog): fecha só pelo botão ou Esc —
// clique fora não fecha, para não perder o que foi digitado.
export default function Modal({
  titulo,
  children,
  onClose,
  width = 560,
}: {
  titulo: string;
  children: React.ReactNode;
  onClose: () => void;
  width?: number;
}) {
  useEffect(() => {
    function tecla(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(11,35,120,.35)",
        display: "grid",
        placeItems: "center",
        padding: 20,
        zIndex: 50,
      }}
    >
      <div className="modal-card" style={{ width, maxWidth: "100%", maxHeight: "90vh", overflowY: "auto" }}>
        <div className="modal-head">
          <h3>{titulo}</h3>
          <button type="button" className="close-x" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
