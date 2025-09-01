"use client"

import * as React from "react"

export default function TesteDialogNativo() {
  return (
    <dialog open style={{ padding: "20px", border: "1px solid black" }}>
      <h2>Teste com dialog nativo</h2>
      <p>Se você está vendo esse texto, o HTML puro está funcionando ✅</p>
      <button style={{ marginRight: "10px", padding: "5px 10px" }}>
        Botão nativo
      </button>
      <button style={{ padding: "5px 10px" }}>
        Outro botão nativo
      </button>
    </dialog>
  )
}
