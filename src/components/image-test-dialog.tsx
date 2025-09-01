
"use client";

import * as React from "react";
import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Camera, ImageOff, PlusCircle, Loader2, Trash2, Expand, Crop, ZoomIn, ZoomOut, RotateCcw, RotateCw, Move } from "lucide-react";
import { saveImage, loadImage, deleteImage, getAllImages } from "@/lib/image-store";
import type { ImageData } from "@/types";
import { SelectionDialog } from "@/components/selection/SelectionDialog";
import { useAssetsContext } from "@/contexts/assets-context";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useModalContext } from "@/contexts/modal-context";
import { ModalHeader } from "./modal-header";


// --- Sub-component: Image Editor Modal ---
interface ImageEditorProps {
  onSave: (photoUrl: string, originalPhotoUrl: string) => void;
  initialImage?: string | null;
}

function ImageEditor({ onSave, initialImage = null }: ImageEditorProps) {
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen('imageTestEditor');

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const cropperRef = React.useRef<any>(null);

  const [imageToEdit, setImageToEdit] = React.useState<string | null>(initialImage);
  const [cropData, setCropData] = React.useState<{ width: number, height: number } | null>(null);

  React.useEffect(() => {
    if(isOpen) {
        setImageToEdit(initialImage);
    }
  }, [isOpen, initialImage]);
  
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e) => setImageToEdit(e.target?.result as string);
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };
  
  const handleCropperAction = (action: 'zoomIn' | 'zoomOut' | 'move' | 'crop' | 'rotateLeft' | 'rotateRight') => {
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
        switch(action) {
            case 'zoomIn': cropper.zoom(0.1); break;
            case 'zoomOut': cropper.zoom(-0.1); break;
            case 'move': cropper.setDragMode('move'); break;
            case 'crop': cropper.setDragMode('crop'); break;
            case 'rotateLeft': cropper.rotate(-45); break;
            case 'rotateRight': cropper.rotate(45); break;
        }
    }
  };

  const handleSaveCroppedImage = () => {
    if (cropperRef.current?.cropper && imageToEdit) {
      const croppedImage = cropperRef.current.cropper.getCroppedCanvas().toDataURL("image/png");
      onSave(croppedImage, imageToEdit);
      closeModal('imageTestEditor');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal('imageTestEditor')}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <ModalHeader />
          <DialogTitle>Capturar e Editar Imagem</DialogTitle>
          <DialogDescription>
            Use a câmera para capturar uma nova imagem ou selecione um arquivo.
          </DialogDescription>
        </DialogHeader>
        
        <Button onClick={() => fileInputRef.current?.click()} className="w-full">
            <Camera className="mr-2 h-4 w-4" /> Capturar/Escolher Imagem
        </Button>
        <input
            type="file"
            accept="image/*"
            capture="environment"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
        />

        <div className="flex-1 w-full bg-muted rounded-md overflow-hidden my-4">
          {imageToEdit ? (
            <Cropper
              src={imageToEdit}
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
          ) : (
             <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                <ImageOff className="h-16 w-16" />
                <p>Aguardando imagem...</p>
            </div>
          )}
        </div>
        
        {imageToEdit && (
            <div className="flex flex-wrap items-center justify-between gap-4 py-2">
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
        )}

        <DialogFooter className="gap-2 sm:justify-end">
            <DialogClose asChild><Button variant="outline" onClick={() => closeModal('imageTestEditor')}>Cancelar</Button></DialogClose>
            <Button onClick={handleSaveCroppedImage} disabled={!imageToEdit}>Salvar Imagem</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


// --- Sub-component: Image Viewer Modal ---
interface ImageViewerProps {
    imageData: ImageData | null;
}

function ImageViewer({ imageData }: ImageViewerProps) {
    const { isModalOpen, closeModal } = useModalContext();
    const isOpen = isModalOpen('imageTestViewer');

    if (!imageData) return null;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal('imageTestViewer')}>
            <DialogContent className="max-w-5xl h-[90vh] flex flex-col">
                <DialogHeader>
                    <ModalHeader />
                    <DialogTitle>Visualizador de Imagem</DialogTitle>
                    <DialogDescription>
                        Visualizando a imagem de teste: {imageData.id}
                    </DialogDescription>
                </DialogHeader>
                <div className="flex-1 min-h-0 flex items-center justify-center">
                    {imageData.fotoUrl && (
                        <img
                            src={imageData.fotoUrl}
                            alt={`Imagem de Teste ${imageData.id}`}
                            className="max-w-full max-h-full object-contain"
                        />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}

// --- Main Component: Image Test Dialog ---
type ActiveSelection = 'organograma' | 'localizacao' | 'descricao' | null;

export function ImageTestDialog() {
  const { isModalOpen, openModal, closeModal } = useModalContext();
  const isOpen = isModalOpen('imageTest');

  const { toast } = useToast();
  const [testImages, setTestImages] = React.useState<ImageData[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [selectedImage, setSelectedImage] = React.useState<ImageData | null>(null);

  // State for debug modals
  const [activeSelection, setActiveSelection] = React.useState<ActiveSelection>(null);
  
  // State for the test fields
  const [organograma, setOrganograma] = React.useState('');
  const [localizacao, setLocalizacao] = React.useState('');
  const [descricao, setDescricao] = React.useState('');
  
  const { listUniqueField, addOrUpdateAsset } = useAssetsContext();
  const organogramasData = listUniqueField('organograma');
  const localizacoesData = listUniqueField('localizacao');
  const descricoesData = listUniqueField('descricao');

  const loadTestImages = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const allImages = await getAllImages();
      // Filter for test images which we'll identify with a "test-" prefix
      setTestImages(allImages.filter(img => img.id.startsWith("test-")));
    } catch (error) {
      console.error("Failed to load test images", error);
      toast({ variant: "destructive", title: "Erro", description: "Não foi possível carregar as imagens de teste." });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    if (isOpen) {
      loadTestImages();
    }
  }, [isOpen, loadTestImages]);

  const handleSaveNewImage = async (photoUrl: string, originalPhotoUrl: string) => {
    const testId = `test-${Date.now()}`;
    try {
      await saveImage(testId, { id: testId, fotoUrl: photoUrl, fotoOriginalUrl: originalPhotoUrl });
      toast({ title: "Imagem de teste salva!", description: `ID: ${testId}` });
      loadTestImages(); // Refresh the gallery
    } catch (error) {
      console.error("Failed to save test image", error);
      toast({ variant: "destructive", title: "Erro ao Salvar", description: "Não foi possível salvar a imagem de teste." });
    }
  };

  const handleDeleteImage = async (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      try {
          await deleteImage(id);
          toast({ title: "Imagem de teste excluída!" });
          loadTestImages(); // Refresh the gallery
      } catch (error) {
          console.error("Failed to delete test image", error);
          toast({ variant: "destructive", title: "Erro ao Excluir", description: "Não foi possível excluir a imagem." });
      }
  };
  
  const handleViewImage = (image: ImageData) => {
      setSelectedImage(image);
      openModal('imageTestViewer');
  }

   const handleSelectAndClose = (value: string) => {
    if (activeSelection === 'organograma') {
      setOrganograma(value);
    } else if (activeSelection === 'localizacao') {
      setLocalizacao(value);
    } else if (activeSelection === 'descricao') {
      setDescricao(value);
    }
    toast({ title: "Valor Selecionado", description: value });
    closeModal('selection');
  };
  
  const handleAddNew = (value: string) => {
      handleSelectAndClose(value);
      toast({ title: "Novo Valor Adicionado", description: value });
  };
  
  const openSelection = (type: ActiveSelection) => {
    setActiveSelection(type);
    openModal('selection');
  }

  const renderContent = () => {
    return (
       <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
          <DialogHeader>
            <ModalHeader />
            <DialogTitle>Laboratório de Teste de Imagens e Seletores</DialogTitle>
            <DialogDescription>
              Adicione imagens para testar o armazenamento e use os botões para testar os modais de seleção.
            </DialogDescription>
          </DialogHeader>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 px-1 py-4 border-y">
                 <div className="space-y-2">
                    <Label htmlFor="test-organograma">Organograma</Label>
                    <div className="flex gap-2">
                        <Input id="test-organograma" value={organograma} readOnly className="bg-muted" onClick={() => openSelection('organograma')} placeholder="Selecione o organograma..."/>
                        <Button variant="outline" onClick={() => openSelection('organograma')}>Testar</Button>
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="test-localizacao">Localização</Label>
                    <div className="flex gap-2">
                        <Input id="test-localizacao" value={localizacao} readOnly className="bg-muted" onClick={() => openSelection('localizacao')} placeholder="Selecione a localização..."/>
                        <Button variant="outline" onClick={() => openSelection('localizacao')}>Testar</Button>
                    </div>
                </div>
                 <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="test-descricao">Descrição</Label>
                    <div className="flex gap-2">
                        <Input id="test-descricao" value={descricao} readOnly className="bg-muted" onClick={() => openSelection('descricao')} placeholder="Selecione ou adicione uma descrição..."/>
                        <Button variant="outline" onClick={() => openSelection('descricao')}>Testar</Button>
                    </div>
                </div>
            </div>

          <div className="flex-1 -mx-6 px-6 overflow-hidden">
            <ScrollArea className="h-full">
               <h3 className="text-sm font-medium text-muted-foreground mb-2">Galeria de Imagens de Teste ({testImages.length})</h3>
              {isLoading ? (
                <div className="h-full flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : testImages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                   <ImageOff className="h-16 w-16" />
                   <p className="mt-4">Nenhuma imagem de teste encontrada.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-1">
                  {testImages.map((img) => (
                    <div key={img.id} className="group relative aspect-square cursor-pointer" onClick={() => handleViewImage(img)}>
                      {img.fotoUrl ? (
                         <img src={img.fotoUrl} alt={`Teste ${img.id}`} className="w-full h-full object-cover rounded-md bg-muted" />
                      ) : (
                         <div className="w-full h-full rounded-md bg-muted flex items-center justify-center">
                            <ImageOff className="h-8 w-8 text-muted-foreground" />
                         </div>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-md">
                          <Expand className="h-8 w-8 text-white" />
                      </div>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => handleDeleteImage(img.id, e)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
          <DialogFooter className="sm:justify-end">
            <Button onClick={() => openModal('imageTestEditor')}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Adicionar Nova Imagem
            </Button>
          </DialogFooter>
        </DialogContent>
    );
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal('imageTest')}>
        {isOpen && renderContent()}
      </Dialog>
      
      <ImageEditor 
        onSave={handleSaveNewImage} 
      />

      <ImageViewer 
        imageData={selectedImage}
      />

      {/* Auxiliary Modals for Debugging */}
       <SelectionDialog
        isOpen={isModalOpen('selection') && activeSelection === 'organograma'}
        onOpenChange={(open) => !open && closeModal('selection')}
        title="Debug: Selecione o Organograma"
        options={organogramasData}
        onSearchChange={() => {}}
        onSelect={handleSelectAndClose}
        onAddNew={handleAddNew}
      />
      
      <SelectionDialog
        isOpen={isModalOpen('selection') && activeSelection === 'localizacao'}
        onOpenChange={(open) => !open && closeModal('selection')}
        title="Debug: Selecione a Localização"
        options={localizacoesData}
        onSearchChange={() => {}}
        onSelect={handleSelectAndClose}
        onAddNew={handleAddNew}
      />

      <SelectionDialog
        isOpen={isModalOpen('selection') && activeSelection === 'descricao'}
        onOpenChange={(open) => !open && closeModal('selection')}
        title="Debug: Selecione ou adicione uma Descrição"
        options={descricoesData}
        onSearchChange={() => {}}
        onSelect={handleSelectAndClose}
        onAddNew={handleAddNew}
      />
    </>
  );
}
