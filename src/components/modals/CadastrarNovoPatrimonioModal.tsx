
"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { SelectionDialog } from "@/components/selection/SelectionDialog";
import { useAssetsContext } from "@/contexts/assets-context";
import { toast } from "@/hooks/use-toast";
import type { Asset } from "@/types";

interface CadastrarNovoPatrimonioModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  patrimonioId?: string; // The patrimonio number from the search
}

type ActiveSelection = 'organograma' | 'localizacao' | 'descricao' | null;

export function CadastrarNovoPatrimonioModal({ isOpen, onOpenChange, patrimonioId }: CadastrarNovoPatrimonioModalProps) {
  const [organograma, setOrganograma] = React.useState('');
  const [localizacao, setLocalizacao] = React.useState('');
  const [descricao, setDescricao] = React.useState('');
  
  const [activeSelection, setActiveSelection] = React.useState<ActiveSelection>(null);
  const [searchQuery, setSearchQuery] = React.useState('');

  const { addOrUpdateAsset, listUniqueField } = useAssetsContext();
  
  const organogramasData = listUniqueField('organograma');
  const localizacoesData = listUniqueField('localizacao');
  const descricoesData = listUniqueField('descricao');

  React.useEffect(() => {
    if (isOpen) {
      setOrganograma('');
      setLocalizacao('');
      setDescricao('');
      setActiveSelection(null);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    if (organograma && localizacao && descricao) {
      const newAsset: Omit<Asset, 'id'> = {
        patrimonio: patrimonioId || `TEMP-${Date.now()}`,
        organograma,
        localizacao,
        descricao,
        isVerified: true,
        isTemporary: !patrimonioId,
        condicao: 'BOM',
        situacao: 'EM USO',
      };
      await addOrUpdateAsset(newAsset);
      toast({
          title: "Patrimônio Cadastrado",
          description: `O item ${newAsset.patrimonio} foi criado com sucesso.`
      });
      onOpenChange(false);
    }
  };

  const handleSelectAndClose = (setter: React.Dispatch<React.SetStateAction<string>>) => (value: string) => {
    setter(value);
    setActiveSelection(null);
  };
  
  const handleAddNew = async (field: 'organograma' | 'localizacao' | 'descricao', value: string) => {
    // This function can be used to add the value to a separate table if needed in the future
    // For now, it just sets the state.
    if(field === 'organograma') setOrganograma(value.toUpperCase());
    if(field === 'localizacao') setLocalizacao(value.toUpperCase());
    if(field === 'descricao') setDescricao(value.toUpperCase());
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
          placeholder={`Selecione a ${label.toLowerCase()}...`}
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
            <DialogTitle>Cadastrar Novo Patrimônio</DialogTitle>
            <DialogDescription>Preencha as informações do novo item.</DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="grid gap-2">
                <Label className="font-semibold">Patrimônio:</Label>
                <div className="p-2 bg-muted rounded-md text-sm">{patrimonioId || "Será gerado um ID temporário"}</div>
            </div>
            {renderClickableInput("Organograma", organograma, () => setActiveSelection('organograma'))}
            {renderClickableInput("Localização", localizacao, () => setActiveSelection('localizacao'))}
            {renderClickableInput("Descrição", descricao, () => setActiveSelection('descricao'))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button onClick={handleConfirm} disabled={!organograma || !localizacao || !descricao}>
              Cadastrar Patrimônio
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

      <SelectionDialog
        isOpen={activeSelection === 'descricao'}
        onOpenChange={(open) => !open && setActiveSelection(null)}
        title="Selecione ou adicione uma Descrição"
        options={descricoesData.filter(d => d.toLowerCase().includes(searchQuery.toLowerCase()))}
        onSearchChange={setSearchQuery}
        onSelect={handleSelectAndClose(setDescricao)}
        onAddNew={(val) => handleAddNew('descricao', val)}
        currentValue={descricao}
      />
    </>
  );
}
