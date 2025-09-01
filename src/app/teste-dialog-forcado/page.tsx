"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export default function TesteDialogForcado() {
  return (
    <Dialog open={true}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Teste do Dialog</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p>TESTE TEXTO</p>
          <button className="px-3 py-1 border border-gray-400 rounded bg-white hover:bg-gray-100">
            TESTE BOTÃO
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
