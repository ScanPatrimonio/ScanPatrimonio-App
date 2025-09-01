
"use client";

import * as React from "react";
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { ArrowLeft } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { cn } from "@/lib/utils";
import { SelectionDialog } from "@/components/selection/SelectionDialog";
import { useAssetsContext } from "@/contexts/assets-context";
import { useModalContext } from "@/contexts/modal-context";
import { ModalHeader } from "../modal-header";

interface LocationFormScreenProps {
  onConfirm: (location: { organograma: string, localizacao: string }) => void;
  onBack: () => void;
}

type ActiveSelection = 'organograma' | 'localizacao' | null;

export function LocationFormScreen({ onConfirm, onBack }: LocationFormScreenProps) {
    const [organograma, setOrganograma] = React.useState('');
    const [localizacao, setLocalizacao] = React.useState('');
    const isMobile = useIsMobile();
    
    const [activeSelection, setActiveSelection] = React.useState<ActiveSelection>(null);
    const [searchQuery, setSearchQuery] = React.useState('');
    const { listUniqueField, addOrUpdateAsset: addNewSelection } = useAssetsContext();
    const { openModal, closeModal, isModalOpen } = useModalContext();

    const organogramasData = listUniqueField('organograma');
    const localizacoesData = listUniqueField('localizacao');

    const handleConfirm = () => {
        if (organograma && localizacao) {
            onConfirm({ 
                organograma: organograma.toUpperCase(), 
                localizacao: localizacao.toUpperCase() 
            });
        }
    };

    const handleSelectAndClose = (setter: React.Dispatch<React.SetStateAction<string>>) => (value: string) => {
        setter(value);
        closeModal('selection');
    };

    const handleAddNew = async (field: 'organograma' | 'localizacao', value: string) => {
        await addNewSelection({ [field]: value.toUpperCase() } as any);
        if(field === 'organograma') setOrganograma(value.toUpperCase());
        if(field === 'localizacao') setLocalizacao(value.toUpperCase());
        closeModal('selection');
    };

    const openSelection = (type: ActiveSelection) => {
        setActiveSelection(type);
        openModal('selection');
    }

    const renderClickableInput = (label: string, value: string, onClick: () => void) => (
      <div className="space-y-1.5">
        <Label htmlFor={label.toLowerCase()}>{label}</Label>
        <Input
          id={label.toLowerCase()}
          readOnly
          value={value}
          className="cursor-pointer bg-background hover:bg-muted"
          placeholder={`Selecione ou digite ${label.toLowerCase()}...`}
          onClick={onClick}
        />
      </div>
    );

    return (
       <>
        <DialogContent 
            className={cn("h-full flex flex-col", isMobile ? "min-h-screen bg-background p-0 rounded-none border-none" : "max-h-[90vh]")}
            onInteractOutside={(e) => { e.preventDefault(); }}
        >
            <DialogHeader className="p-6 pb-4 border-b">
                <ModalHeader />
                <DialogTitle>Local da Verificação</DialogTitle>
                <DialogDescription>
                    Informe o organograma e a localização onde os bens serão verificados.
                </DialogDescription>
            </DialogHeader>
            <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-4">
                  {renderClickableInput("Organograma", organograma, () => openSelection('organograma'))}
                  {renderClickableInput("Localização", localizacao, () => openSelection('localizacao'))}
                </div>
            </div>
            <DialogFooter className="p-6 pt-4 border-t justify-between">
                <Button variant="outline" onClick={onBack}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar
                </Button>
                <Button onClick={handleConfirm} disabled={!organograma || !localizacao}>
                    Confirmar Localização
                </Button>
            </DialogFooter>
        </DialogContent>
        
        <SelectionDialog
            isOpen={isModalOpen('selection') && activeSelection === 'organograma'}
            onOpenChange={(open) => !open && closeModal('selection')}
            title="Selecione o Organograma"
            options={organogramasData}
            onSearchChange={setSearchQuery}
            onSelect={handleSelectAndClose(setOrganograma)}
            onAddNew={(val) => handleAddNew('organograma', val)}
            currentValue={organograma}
            searchPlaceholder="Buscar organograma..."
        />
      
        <SelectionDialog
            isOpen={isModalOpen('selection') && activeSelection === 'localizacao'}
            onOpenChange={(open) => !open && closeModal('selection')}
            title="Selecione a Localização"
            options={localizacoesData}
            onSearchChange={setSearchQuery}
            onSelect={handleSelectAndClose(setLocalizacao)}
            onAddNew={(val) => handleAddNew('localizacao', val)}
            currentValue={localizacao}
            searchPlaceholder="Buscar localização..."
        />
       </>
    );
}

    
