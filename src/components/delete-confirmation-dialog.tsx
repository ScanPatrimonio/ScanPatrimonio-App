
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
import { Badge } from "./ui/badge";
import { useModalContext } from "@/contexts/modal-context";

interface DeleteConfirmationDialogProps {
  onConfirm: () => void;
  assetDescription: string;
  assetPatrimonio?: string;
}

export function DeleteConfirmationDialog({
  onConfirm,
  assetDescription,
  assetPatrimonio,
}: DeleteConfirmationDialogProps) {
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen('deleteConfirmation');

  const handleConfirm = () => {
    onConfirm();
    closeModal('deleteConfirmation');
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && closeModal('deleteConfirmation')}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir permanentemente o patrimônio abaixo? Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="p-4 my-2 bg-muted rounded-md border text-sm">
            {assetPatrimonio && <p className="font-semibold text-foreground">Patrimônio: <Badge variant="secondary">{assetPatrimonio}</Badge></p>}
            <p className="mt-1 text-muted-foreground">{assetDescription || "Item sem descrição"}</p>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => closeModal('deleteConfirmation')}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} className="bg-destructive hover:bg-destructive/90">
            Sim, Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
