"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export default function TesteDialog() {
  return (
    <Dialog open={true}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Teste do Dialog</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p>Se você está vendo esse texto, o Dialog está funcionando ✅</p>
          <button className="px-3 py-1 border border-gray-400 rounded bg-white hover:bg-gray-100">
            Botão nativo
          </button>
          <Button variant="outline">
            Botão do shadcn
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
