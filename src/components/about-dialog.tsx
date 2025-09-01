
"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Logo } from "./icons";
import { useModalContext } from "@/contexts/modal-context";
import { ModalHeader } from "./modal-header";

export function AboutDialog() {
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen('about');

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal('about')}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center pt-8">
            <ModalHeader />
            <Logo className="h-16 w-16 text-primary" />
            <DialogTitle className="text-2xl">ScanPatrimônio</DialogTitle>
            <DialogDescription>Versão 1.0.0</DialogDescription>
        </DialogHeader>
        <div className="text-center text-sm text-muted-foreground space-y-2 py-4">
            <p>
                Este aplicativo foi desenvolvido para simplificar o gerenciamento e a verificação de ativos.
            </p>
            <p className="font-medium">
                Desenvolvido por Gilson - APO
            </p>
        </div>
        <DialogFooter className="sm:justify-center">
            <Button type="button" variant="secondary" onClick={() => closeModal('about')}>
                Fechar
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
