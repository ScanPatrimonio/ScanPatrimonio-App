
"use client";

import * as React from "react";
import type { Asset } from "@/types";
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
import { AlertTriangle, ArrowRight } from "lucide-react";
import { useModalContext } from "@/contexts/modal-context";
import { ModalHeader } from "../modal-header";

export interface DivergenceInfo {
  asset: Asset;
  newOrganograma?: string;
  newLocalizacao?: string;
}

interface DivergenceConfirmationDialogProps {
  onConfirm: (confirmed: boolean) => void;
  divergenceInfo: DivergenceInfo | null;
}

export function DivergenceConfirmationDialog({
  onConfirm,
  divergenceInfo,
}: DivergenceConfirmationDialogProps) {
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen('divergenceConfirmation');

  if (!divergenceInfo) return null;

  const { asset, newOrganograma, newLocalizacao } = divergenceInfo;

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && closeModal('divergenceConfirmation')}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <ModalHeader />
          <AlertDialogTitle className="flex items-center gap-2">
             <AlertTriangle className="h-6 w-6 text-yellow-500" />
            Divergência Encontrada
          </AlertDialogTitle>
          <AlertDialogDescription>
            A localização do bem no sistema é diferente do local da verificação. Deseja pré-preencher as observações com os novos dados?
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="my-2 space-y-3 rounded-md border bg-muted/50 p-4 text-sm">
          {newOrganograma && (
            <div>
              <p className="font-semibold text-muted-foreground">Organograma:</p>
              <div className="flex items-center gap-2">
                <span className="text-destructive line-through">{asset.organograma}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
                <span className="font-bold text-green-600">{newOrganograma}</span>
              </div>
            </div>
          )}
          {newLocalizacao && (
            <div>
              <p className="font-semibold text-muted-foreground">Localização:</p>
               <div className="flex items-center gap-2">
                <span className="text-destructive line-through">{asset.localizacao}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
                <span className="font-bold text-green-600">{newLocalizacao}</span>
              </div>
            </div>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => onConfirm(false)}>Ver sem Alterar</AlertDialogCancel>
          <AlertDialogAction onClick={() => onConfirm(true)}>
            Sim, Atualizar Observação
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
