"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export default function LocalDaVerificacaoModalDebug() {
  console.log("🔍 Modal Debug renderizou!")

  return (
    <Dialog open={true}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Debug do Modal</DialogTitle>
          <DialogDescription>
            Este é um modal de depuração para testar a renderização de componentes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <p>Texto fixo ✅</p>
          <button className="px-3 py-1 border border-gray-400 rounded bg-white hover:bg-gray-100">
            Botão nativo
          </button>
          <Button variant="outline">Botão do shadcn</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
