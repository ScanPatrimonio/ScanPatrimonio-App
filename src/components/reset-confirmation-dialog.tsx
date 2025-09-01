
"use client";

import * as React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useModalContext } from "@/contexts/modal-context";

interface ResetConfirmationDialogProps {
  onConfirm: () => void;
}

export function ResetConfirmationDialog({ onConfirm }: ResetConfirmationDialogProps) {
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen('resetConfirmation');

  const handleConfirm = () => {
    onConfirm();
    closeModal('resetConfirmation');
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && closeModal('resetConfirmation')}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Limpar Todos os Dados?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta ação é irreversível e excluirá todos os patrimônios, verificados ou não.
            Você perderá todas as fotos e observações. Deseja continuar?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => closeModal('resetConfirmation')}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} className="bg-destructive hover:bg-destructive/90">
            Sim, Limpar Tudo
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
