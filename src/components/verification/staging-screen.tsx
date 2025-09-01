
"use client";

import * as React from "react";
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { MapPin } from "lucide-react";

interface StagingScreenProps {
  onSetLocation: () => void;
  onIndividualVerification: () => void;
  onClose: () => void;
}

export function StagingScreen({ onSetLocation, onIndividualVerification, onClose }: StagingScreenProps) {
  return (
    <DialogContent>
        <DialogHeader>
            <DialogTitle>Modo de Verificação</DialogTitle>
            <DialogDescription>
                Como você deseja proceder com a verificação dos bens?
            </DialogDescription>
        </DialogHeader>
        <div className="text-center space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
                Você pode definir uma localização padrão (ex: Sala 101) para verificar vários itens de uma vez ou verificar cada item individualmente.
            </p>
            <div className="flex flex-col gap-3">
                <Button size="lg" onClick={onSetLocation}>
                    <MapPin className="mr-2" />
                    Local da Verificação
                </Button>
                <Button size="lg" variant="outline" onClick={onIndividualVerification}>
                    Verificação Individual
                </Button>
            </div>
        </div>
        <DialogFooter>
            <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        </DialogFooter>
    </DialogContent>
  );
}
