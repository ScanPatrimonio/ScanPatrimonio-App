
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
import type { Asset } from "@/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "./ui/badge";
import { useModalContext } from "@/contexts/modal-context";
import { ModalHeader } from "./modal-header";

interface UpdateConfirmationDialogProps {
  onConfirm: () => void;
  assetsToUpdate: Asset[];
  newAssetCount: number;
}

export function UpdateConfirmationDialog({
  onConfirm,
  assetsToUpdate,
  newAssetCount,
}: UpdateConfirmationDialogProps) {
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen('updateConfirmation');

  const handleConfirm = () => {
    onConfirm();
    closeModal('updateConfirmation');
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && closeModal('updateConfirmation')}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <ModalHeader />
          <AlertDialogTitle>Confirmar Importação</AlertDialogTitle>
          <AlertDialogDescription>
            Encontramos itens que já existem na sua base de dados. Deseja
            atualizá-los com as informações do arquivo?
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="text-sm">
            {newAssetCount > 0 && <p>{newAssetCount} novo(s) item(ns) será(ão) adicionado(s).</p>}
            {assetsToUpdate.length > 0 && <p>{assetsToUpdate.length} item(ns) existente(s) será(ão) atualizado(s):</p>}
        </div>

        {assetsToUpdate.length > 0 && (
          <ScrollArea className="h-40 w-full rounded-md border p-2">
            <div className="flex flex-wrap gap-2">
                {assetsToUpdate.map((asset) => (
                    <Badge key={asset.id} variant="secondary">
                        {asset.patrimonio}
                    </Badge>
                ))}
            </div>
          </ScrollArea>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => closeModal('updateConfirmation')}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>Sim, Atualizar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
