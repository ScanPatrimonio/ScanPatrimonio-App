
"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { SelectionDialog } from "@/components/selection/SelectionDialog";
import { useAssetsContext } from "@/contexts/assets-context";
import type { Asset } from "@/types";
import { toast } from "@/hooks/use-toast";

interface DetalhesPatrimonioModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  patrimonio: Asset | null;
}

type ActiveSelection = 'organograma' | 'localizacao' | null;

export function DetalhesPatrimonioModal({ isOpen, onOpenChange, patrimonio }: DetalhesPatrimonioModalProps) {
  const [organograma, setOrganograma] = React.useState('');
  const [localizacao, setLocalizacao] = React.useState('');
  
  const [activeSelection, setActiveSelection] = React.useState<ActiveSelection>(null);
  const [searchQuery, setSearchQuery] = React.useState('');

  const { addOrUpdateAsset, listUniqueField } = useAssetsContext();

  const organogramasData = listUniqueField('organograma');
  const localizacoesData = listUniqueField('localizacao');

  React.useEffect(() => {
    if (isOpen && patrimonio) {
      setOrganograma(patrimonio.organograma || "");
      setLocalizacao(patrimonio.localizacao || "");
    }
  }, [isOpen, patrimonio]);

  const handleConfirm = async () => {
    if (patrimonio && organograma && localizacao) {
      await addOrUpdateAsset({ ...patrimonio, organograma, localizacao, isVerified: true });
      toast({
          title: "Patrimônio Atualizado",
          description: `O item ${patrimonio.patrimonio} foi atualizado com sucesso.`
      });
      onOpenChange(false);
    }
  };

  const handleSelectAndClose = (setter: React.Dispatch<React.SetStateAction<string>>) => (value: string) => {
    setter(value);
    setActiveSelection(null);
  };
  
  const handleAddNew = async (field: 'organograma' | 'localizacao', value: string) => {
    if(field === 'organograma') setOrganograma(value.toUpperCase());
    if(field === 'localizacao') setLocalizacao(value.toUpperCase());
  }


  const renderClickableInput = (label: string, value: string, onButtonClick: () => void) => (
    <div className="space-y-1.5">
      <Label htmlFor={label.toLowerCase()}>{label}</Label>
      <div className="flex items-center gap-2">
        <Input 
          id={label.toLowerCase()}
          readOnly 
          value={value} 
          className="cursor-pointer bg-muted" 
          placeholder={`Selecione ${label.toLowerCase()}...`}
          onClick={onButtonClick}
        />
        <Button variant="outline" onClick={onButtonClick}>Selecionar</Button>
      </div>
    </div>
  );

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent onInteractOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Detalhes do Patrimônio</DialogTitle>
            <DialogDescription>Ajuste as informações do patrimônio.</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="grid gap-2">
                <Label className="font-semibold">Patrimônio:</Label>
                <div className="p-2 bg-muted rounded-md text-sm">{patrimonio?.patrimonio || "N/A"}</div>
            </div>
            <div className="grid gap-2">
                <Label className="font-semibold">Descrição:</Label>
                <div className="p-2 bg-muted rounded-md text-sm">{patrimonio?.descricao || "N/A"}</div>
            </div>
            {renderClickableInput("Organograma", organograma, () => setActiveSelection('organograma'))}
            {renderClickableInput("Localização", localizacao, () => setActiveSelection('localizacao'))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button onClick={handleConfirm} disabled={!organograma || !localizacao || (organograma === patrimonio?.organograma && localizacao === patrimonio?.localizacao)}>
              Confirmar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <SelectionDialog
        isOpen={activeSelection === 'organograma'}
        onOpenChange={(open) => !open && setActiveSelection(null)}
        title="Selecione o Organograma"
        options={organogramasData.filter(o => o.toLowerCase().includes(searchQuery.toLowerCase()))}
        onSearchChange={setSearchQuery}
        onSelect={handleSelectAndClose(setOrganograma)}
        onAddNew={(val) => handleAddNew('organograma', val)}
        currentValue={organograma}
      />
      
      <SelectionDialog
        isOpen={activeSelection === 'localizacao'}
        onOpenChange={(open) => !open && setActiveSelection(null)}
        title="Selecione a Localização"
        options={localizacoesData.filter(l => l.toLowerCase().includes(searchQuery.toLowerCase()))}
        onSearchChange={setSearchQuery}
        onSelect={handleSelectAndClose(setLocalizacao)}
        onAddNew={(val) => handleAddNew('localizacao', val)}
        currentValue={localizacao}
      />
    </>
  );
}
