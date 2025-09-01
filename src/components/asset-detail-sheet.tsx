
"use client";

import * as React from "react";
import type { Asset, ImageData } from "@/types";
import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";
import { ModalHeader } from './modal-header';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Camera, Ticket, Trash2, Wand2, Loader2, Crop, ZoomIn, ZoomOut, RotateCcw, RotateCw, Move, Pencil, ImageOff, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { loadImage, deleteImage } from "@/lib/image-store";
import { SelectionDialog } from "@/components/selection/SelectionDialog";
import { useAssetsContext } from "@/contexts/assets-context";
import { useModalContext } from "@/contexts/modal-context";

type ActiveSelection = 'organograma' | 'localizacao' | 'descricao' | null;

// --- Sub-componente para Visualização da Imagem Salva ---
function ImageViewerDialog({ imageSrc, title }: { imageSrc: string, title?: string }) {
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen('imagePreview');
  
  if (!imageSrc) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal('imagePreview')}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Imagem Salva</DialogTitle>
          <DialogDescription>
            A imagem para o item "{title}" foi atualizada.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center p-4">
          <img src={imageSrc} alt="Imagem salva" className="max-w-full max-h-[60vh] rounded-md" />
        </div>
        <DialogFooter>
          <Button onClick={() => closeModal('imagePreview')}>
            <CheckCircle className="mr-2 h-4 w-4" />
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


interface AssetDetailSheetProps {
  asset: Asset | null; 
  onPhotoUpdate: (assetId: string, newPhotoUrl: string, newOriginalPhotoUrl?: string) => Promise<boolean>;
  onUpdateAsset: (assetId: string, updates: Partial<Asset>) => void;
  onGenerateLabel: (asset: Asset) => void;
  isCreating?: boolean;
}

export function AssetDetailSheet({
  asset,
  onPhotoUpdate,
  onUpdateAsset,
  onGenerateLabel,
  isCreating = false,
}: AssetDetailSheetProps) {
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const cropperRef = React.useRef<any>(null);
  const { listUniqueField, addOrUpdateAsset: addNewSelection } = useAssetsContext();
  const { openModal, closeModal, isModalOpen } = useModalContext();

  const isOpen = isModalOpen('assetDetails');
  
  const [imageToCrop, setImageToCrop] = React.useState<string | null>(null);
  const [isAiProcessing, setIsAiProcessing] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [cropData, setCropData] = React.useState<{ width: number, height: number } | null>(null);
  
  // Estados para os campos do formulário
  const [patrimonio, setPatrimonio] = React.useState("");
  const [descricao, setDescricao] = React.useState("");
  const [organograma, setOrganograma] = React.useState("");
  const [localizacao, setLocalizacao] = React.useState("");
  const [condicao, setCondicao] = React.useState("Bom");
  const [plaquetaVerificada, setPlaquetaVerificada] = React.useState<Asset['plaquetaVerificada']>();
  const [descricaoCorreta, setDescricaoCorreta] = React.useState<'Sim' | 'Não'>();

  const [isLoadingImage, setIsLoadingImage] = React.useState(true);
  const [displayedImage, setDisplayedImage] = React.useState<ImageData | null>(null);

  // Estados para modais de seleção
  const [activeSelection, setActiveSelection] = React.useState<ActiveSelection>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  
  const organogramasData = listUniqueField('organograma');
  const localizacoesData = listUniqueField('localizacao');
  const descricoesData = listUniqueField('descricao');

  React.useEffect(() => {
    const loadAndSetImage = async () => {
      if (asset?.id && asset.hasPhoto) {
        setIsLoadingImage(true);
        try {
          const data = await loadImage(asset.id);
          setDisplayedImage(data);
        } catch (error) {
          console.error("Erro ao carregar imagem no detalhe:", error);
          setDisplayedImage(null);
        } finally {
          setIsLoadingImage(false);
        }
      } else {
        setDisplayedImage(null);
        setIsLoadingImage(false);
      }
    };

    if (asset && isOpen) {
      loadAndSetImage();
      setPatrimonio(asset.patrimonio);
      setDescricao(isCreating ? "" : (asset.observacaoDescricao || asset.descricao));
      setOrganograma(isCreating ? asset.organograma : (asset.observacaoOrganograma || asset.organograma));
      setLocalizacao(isCreating ? asset.localizacao : (asset.observacaoLocalizacao || asset.localizacao));
      setCondicao(isCreating ? "Bom" : (asset.observacaoCondicao || asset.condicao));
      setPlaquetaVerificada(asset.plaquetaVerificada || 'Sim');
      
      if (isCreating) {
        setDescricaoCorreta('Sim'); // Assume descrição correta para novos itens
      } else {
        setDescricaoCorreta(asset.observacaoDescricao ? 'Não' : 'Sim');
      }
    }
  }, [asset, isCreating, isOpen]);

  const handleTakePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImageToCrop(result);
        openModal('imageEditor');
      };
      reader.readAsDataURL(file);
    }
     if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCropperAction = (action: 'zoomIn' | 'zoomOut' | 'move' | 'crop' | 'rotateLeft' | 'rotateRight') => {
    const cropper = cropperRef.current?.cropper;
    if (!cropper) return;

    switch(action) {
        case 'zoomIn': cropper.zoom(0.1); break;
        case 'zoomOut': cropper.zoom(-0.1); break;
        case 'move': cropper.setDragMode('move'); break;
        case 'crop': cropper.setDragMode('crop'); break;
        case 'rotateLeft': cropper.rotate(-45); break;
        case 'rotateRight': cropper.rotate(45); break;
    }
  };
  
  const handleSaveImage = async (imageToSave: string, originalImage: string | undefined) => {
    if (!asset) return false;
    setIsSaving(true);
    try {
      const success = await onPhotoUpdate(asset.id, imageToSave, originalImage);
      if (success) {
        setDisplayedImage({ id: asset.id, fotoUrl: imageToSave, fotoOriginalUrl: originalImage });
        resetEditorState();
        closeModal('imageEditor');
        openModal('imagePreview');
      }
      return success;
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleSaveCroppedImage = async () => {
    if (!cropperRef.current?.cropper) return;
    const croppedImage = cropperRef.current.cropper.getCroppedCanvas().toDataURL("image/png");
    await handleSaveImage(croppedImage, imageToCrop || displayedImage?.fotoOriginalUrl);
  };

  const handleAiEdit = async () => {
    if (!imageToCrop) return;
    setIsAiProcessing(true);
    toast({ title: 'Processando com IA...', description: 'Aguarde, isso pode levar alguns segundos.'});
    try {
      // Temporarily remove AI call as it's unstable
      // const result = await editImage({ photoDataUri: imageToCrop });
      // await handleSaveImage(result.photoDataUri, imageToCrop);
      throw new Error("A funcionalidade de IA está temporariamente desativada.");
    } catch (error: any) {
      console.error("AI edit error:", error);
      toast({ variant: "destructive", title: "Erro de IA", description: error.message || "Não foi possível processar a imagem com IA." });
    } finally {
      setIsAiProcessing(false);
    }
  };

  const handleDeletePhoto = async () => {
    if (asset) {
        await deleteImage(asset.id);
        await onUpdateAsset(asset.id, { hasPhoto: false });
        setDisplayedImage(null);
    }
  };

  const resetEditorState = () => {
      setImageToCrop(null);
      setCropData(null);
  };

  const handleCloseSheet = () => {
    closeModal('assetDetails');
  }

  const handleSaveChanges = () => {
    if (asset) {
      // Validation for creating new assets
      if (isCreating) {
        const missingFields = [];
        if (!patrimonio) missingFields.push("Patrimônio");
        if (!descricao) missingFields.push("Descrição");
        if (!organograma) missingFields.push("Organograma");
        if (!localizacao) missingFields.push("Localização");
        if (!condicao) missingFields.push("Condição");
        if (!displayedImage?.fotoUrl) missingFields.push("Foto");

        if (missingFields.length > 0) {
          toast({
            variant: "destructive",
            title: "Campos Obrigatórios",
            description: `Por favor, preencha os seguintes campos: ${missingFields.join(', ')}.`,
          });
          return;
        }
      }

      const updates: Partial<Asset> = {
        isTemporary: false,
        isVerified: true,
        plaquetaVerificada: plaquetaVerificada,
        patrimonio: patrimonio,
        situacao: "Em uso",
      };

      if (isCreating) {
        updates.descricao = descricao.toUpperCase();
        updates.organograma = organograma.toUpperCase();
        updates.localizacao = localizacao.toUpperCase();
        updates.condicao = condicao.toUpperCase();
      } else {
        updates.observacaoDescricao = (descricaoCorreta === 'Não' && descricao.toUpperCase() !== asset.descricao) ? descricao.toUpperCase() : "";
        updates.observacaoOrganograma = organograma.toUpperCase() !== asset.organograma ? organograma.toUpperCase() : "";
        updates.observacaoLocalizacao = localizacao.toUpperCase() !== asset.localizacao ? localizacao.toUpperCase() : "";
        updates.observacaoCondicao = condicao.toUpperCase() !== asset.condicao ? condicao.toUpperCase() : "";
      }
      
      onUpdateAsset(asset.id, updates);
      
      toast({
        title: isCreating ? "Patrimônio Cadastrado" : "Alterações Salvas",
        description: isCreating ? "O novo item foi salvo com sucesso." : "As informações do patrimônio foram salvas com sucesso.",
      });
      handleCloseSheet(); // Close the sheet
    }
  };
  
  const handleGenerateLabelClick = () => {
    if(asset) {
        onGenerateLabel(asset);
    }
  };

  const renderImage = () => {
    if (isLoadingImage) {
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      );
    }

    if (displayedImage?.fotoUrl) {
      return (
        <img
          src={displayedImage.fotoUrl}
          alt={asset?.descricao || 'Imagem do patrimônio'}
          className="w-full h-full object-cover"
        />
      );
    }

    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center h-full">
        <ImageOff className="h-16 w-16" />
        <p>Sem foto</p>
      </div>
    );
  };

  const handleSelectAndClose = React.useCallback((setter: React.Dispatch<React.SetStateAction<string>>) => (value: string) => {
    setter(value);
    closeModal('selection');
  }, [closeModal]);

  const handleAddNewSelection = async (field: 'organograma' | 'localizacao' | 'descricao', value: string) => {
    const assetData = { [field]: value.toUpperCase() };
    await addNewSelection(assetData as any);
    if(field === 'organograma') setOrganograma(value.toUpperCase());
    if(field === 'localizacao') setLocalizacao(value.toUpperCase());
    if(field === 'descricao') setDescricao(value.toUpperCase());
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
      <Sheet open={isOpen} onOpenChange={(open) => !open && handleCloseSheet()}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <ModalHeader />
            <SheetTitle>{isCreating ? 'Cadastrar Novo Patrimônio' : 'Detalhes do Patrimônio'}</SheetTitle>
            <SheetDescription>
              {isCreating ? "Preencha as informações do novo item." : "Informações completas e observações sobre o item selecionado."}
            </SheetDescription>
          </SheetHeader>
          <Separator className="my-4" />
          <div className="space-y-4">
            <div className="space-y-2">
                <div className="relative group aspect-video w-full rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                  {renderImage()}
                </div>

                {displayedImage?.fotoUrl && (
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => { setImageToCrop(displayedImage.fotoOriginalUrl || displayedImage.fotoUrl); openModal('imageEditor'); }}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Editar
                        </Button>
                        <Button variant="destructive" size="sm" onClick={handleDeletePhoto}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Excluir
                        </Button>
                    </div>
                )}
            </div>

            <Button
              className="w-full"
              variant="outline"
              onClick={handleTakePhotoClick}
              disabled={!asset?.id}
            >
              <Camera className="mr-2 h-4 w-4" />
              {asset?.hasPhoto ? "Tirar Nova Foto" : "Tirar Foto"}
            </Button>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
            />

            <div className="space-y-4 text-sm">
              <div className="space-y-3">
                <div>
                  <Label className="font-semibold text-muted-foreground">Número do Patrimônio</Label>
                   <Input 
                    id="patrimonio" 
                    value={patrimonio} 
                    onChange={(e) => setPatrimonio(e.target.value.toUpperCase())}
                    disabled={!isCreating}
                    className="mt-1"
                  />
                </div>

                {isCreating ? (
                  renderClickableInput("Descrição", descricao, () => openSelection("descricao"))
                ) : (
                  <div>
                    <Label className="font-semibold text-muted-foreground">Descrição</Label>
                    <p className="mt-1 text-foreground">{asset?.descricao}</p>
                  </div>
                )}

                <div>
                  <Label className="font-semibold text-muted-foreground">Situação</Label>
                  <p className="mt-1 text-foreground">{asset?.situacao}</p>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label className="font-semibold text-muted-foreground">Possui Plaqueta?</Label>
                  <RadioGroup
                    value={plaquetaVerificada}
                    onValueChange={(value: 'Sim' | 'Não') => setPlaquetaVerificada(value)}
                    className="flex items-center space-x-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Sim" id="plaqueta-sim" />
                      <Label htmlFor="plaqueta-sim">Sim</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Não" id="plaqueta-nao" />
                      <Label htmlFor="plaqueta-nao">Não</Label>
                    </div>
                  </RadioGroup>
                </div>

                <Button variant="secondary" className="w-full" onClick={handleGenerateLabelClick}>
                    <Ticket className="mr-2 h-4 w-4" />
                    Gerar Etiqueta
                </Button>

                {!isCreating && (
                  <div className="space-y-2">
                    <Label className="font-semibold text-muted-foreground">A descrição está correta?</Label>
                    <RadioGroup
                      value={descricaoCorreta}
                      onValueChange={(value: 'Sim' | 'Não') => setDescricaoCorreta(value)}
                      className="flex items-center space-x-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Sim" id="desc-sim" />
                        <Label htmlFor="desc-sim">Sim</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Não" id="desc-nao" />
                        <Label htmlFor="desc-nao">Não</Label>
                      </div>
                    </RadioGroup>
                  </div>
                )}

                {descricaoCorreta === 'Não' && !isCreating && (
                  renderClickableInput("Observação da Descrição", descricao, () => openSelection("descricao"))
                )}

                <div className="p-3 border rounded-md space-y-3 bg-muted/20">
                  <div>
                    <Label htmlFor="organograma-obs">{isCreating ? "Cadastrar Organograma" : `Organograma Atual: ${asset?.organograma}`}</Label>
                    {renderClickableInput("Organograma", organograma, () => openSelection("organograma"))}
                  </div>

                  <div>
                    <Label htmlFor="localizacao-obs">{isCreating ? "Cadastrar Localização" : `Localização Atual: ${asset?.localizacao}`}</Label>
                    {renderClickableInput("Localização", localizacao, () => openSelection("localizacao"))}
                  </div>
                  
                  <div>
                      <Label htmlFor="condicao-obs" className="font-semibold">{isCreating ? "Condição" : `Condição Atual: ${asset?.condicao}`}</Label>
                      <Input id="condicao-obs" placeholder={isCreating ? "Condição do item (Ex: Bom, Regular)..." : "Alterar condição..."} className="mt-1" style={{ textTransform: 'uppercase' }} value={condicao} onChange={(e) => setCondicao(e.target.value.toUpperCase())} />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <SheetFooter className="mt-6 flex flex-row sm:flex-row gap-2 pt-4 border-t">
            <Button onClick={handleCloseSheet} variant="outline" className="w-full">
              Cancelar
            </Button>
            <Button onClick={handleSaveChanges} className="w-full">
              {isCreating ? "Cadastrar" : "Salvar"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog open={isModalOpen('imageEditor')} onOpenChange={(open) => !open && closeModal('imageEditor')}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
            <DialogHeader>
                <ModalHeader />
                <DialogTitle>Editar Imagem</DialogTitle>
                <DialogDescription>Ajuste a imagem para o melhor enquadramento.</DialogDescription>
            </DialogHeader>

            <div className="flex-1 w-full bg-muted rounded-md overflow-hidden">
              {imageToCrop && (
                  <Cropper
                      src={imageToCrop}
                      style={{ height: "100%", width: "100%" }}
                      initialAspectRatio={16 / 9}
                      guides={true}
                      viewMode={1}
                      dragMode="move"
                      responsive={true}
                      background={false}
                      autoCropArea={0.8}
                      checkOrientation={false}
                      ref={cropperRef}
                      crop={() => setCropData(cropperRef.current?.cropper.getData(true))}
                  />
              )}
            </div>
            
            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="flex gap-2">
                   <Button variant="outline" size="icon" title="Mover" onClick={() => handleCropperAction('move')}><Move/></Button>
                   <Button variant="outline" size="icon" title="Recortar" onClick={() => handleCropperAction('crop')}><Crop/></Button>
                   <Button variant="outline" size="icon" title="Zoom In" onClick={() => handleCropperAction('zoomIn')}><ZoomIn/></Button>
                   <Button variant="outline" size="icon" title="Zoom Out" onClick={() => handleCropperAction('zoomOut')}><ZoomOut/></Button>
                   <Button variant="outline" size="icon" title="Girar Esquerda" onClick={() => handleCropperAction('rotateLeft')}><RotateCcw/></Button>
                   <Button variant="outline" size="icon" title="Girar Direita" onClick={() => handleCropperAction('rotateRight')}><RotateCw/></Button>
                </div>
                {cropData && <div className="text-xs text-muted-foreground">W: {Math.round(cropData.width)}px H: {Math.round(cropData.height)}px</div>}
            </div>
            
            <DialogFooter>
                 <Button variant="outline" onClick={() => closeModal('imageEditor')}>Cancelar</Button>
                <Button 
                    onClick={handleSaveCroppedImage}
                    disabled={isSaving || isAiProcessing}
                >
                    {(isSaving || isAiProcessing) && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Salvar Imagem
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <ImageViewerDialog
        imageSrc={displayedImage?.fotoUrl || ""}
        title={asset?.descricao}
      />
      
      <SelectionDialog
        isOpen={isModalOpen('selection') && activeSelection === 'organograma'}
        onOpenChange={(open) => !open && closeModal('selection')}
        title="Selecione o Organograma"
        options={organogramasData}
        onSearchChange={setSearchQuery}
        onSelect={handleSelectAndClose(setOrganograma)}
        onAddNew={(val) => handleAddNewSelection('organograma', val)}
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
        onAddNew={(val) => handleAddNewSelection('localizacao', val)}
        currentValue={localizacao}
        searchPlaceholder="Buscar localização..."
      />

      <SelectionDialog
        isOpen={isModalOpen('selection') && activeSelection === 'descricao'}
        onOpenChange={(open) => !open && closeModal('selection')}
        title="Selecione ou adicione uma Descrição"
        options={descricoesData}
        onSearchChange={setSearchQuery}
        onSelect={handleSelectAndClose(setDescricao)}
        onAddNew={(val) => handleAddNewSelection('descricao', val)}
        currentValue={descricao}
        searchPlaceholder="Buscar ou adicionar nova descrição..."
      />
    </>
  );
}

    