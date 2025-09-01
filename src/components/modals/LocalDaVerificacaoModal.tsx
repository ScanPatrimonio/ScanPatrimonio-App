"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface LocalDaVerificacaoModalProps {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  activeSelection?: string
}

export function LocalDaVerificacaoModal({
  isOpen,
  onOpenChange,
  activeSelection,
}: LocalDaVerificacaoModalProps) {
  console.log("🔍 LocalDaVerificacaoModal renderizou")
  console.log("➡️ isOpen:", isOpen)
  console.log("➡️ activeSelection:", activeSelection)

  const renderClickableInput = (label: string, value: string, onButtonClick: () => void) => {
    console.log("✅ renderClickableInput chamado:", label, value)
    return (
      <div className="flex items-center space-x-2 border p-2">
        <span>{label}</span>
        <Button onClick={onButtonClick}>Abrir seleção</Button>
      </div>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Local da Verificação</DialogTitle>
          <DialogDescription>Escolha um local</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Aqui uso activeSelection como condição de exemplo */}
          {activeSelection === "local" &&
            renderClickableInput("Localização", "Centro Administrativo", () => {
              console.log("📌 Botão clicado!")
            })}
        </div>
      </DialogContent>
    </Dialog>
  )
}
