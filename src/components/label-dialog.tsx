
"use client";

import * as React from "react";
import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { Asset } from "@/types";
import { AssetLabel } from "./asset-label";
import { Separator } from "./ui/separator";
import { Printer, Upload, Trash2, FileScan } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ModalHeader } from './modal-header';
import { useModalContext } from "@/contexts/modal-context";


interface LabelDialogProps {
  asset: Asset | null;
  onOpenChange: (isOpen: boolean) => void;
}

interface LogoState {
  src: string;
  width: number;
  height: number;
}

export function LabelDialog({ onOpenChange, asset }: LabelDialogProps) {
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen('label');
  
  const { toast } = useToast();
  const labelRef = React.useRef<HTMLDivElement>(null);
  const logoInputRef = React.useRef<HTMLInputElement>(null);
  const cropperRef = React.useRef<any>(null);

  // State for label customization
  const [logo, setLogo] = React.useState<LogoState | null>(null);
  const [customText, setCustomText] = React.useState("PATRIMÔNIO");
  const [codeType, setCodeType] = React.useState<"qrcode" | "barcode">("qrcode");
  const [labelWidth, setLabelWidth] = React.useState(50);
  const [labelHeight, setLabelHeight] = React.useState(20);

  // State for image cropping
  const [imageToCrop, setImageToCrop] = React.useState<string | null>(null);
  const [cropData, setCropData] = React.useState<{ width: number, height: number } | null>(null);
  const [aspectRatio, setAspectRatio] = React.useState<number>(NaN);

  const handleClose = () => {
    closeModal('label');
    onOpenChange(false);
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageToCrop(event.target?.result as string);
      };
      reader.readAsDataURL(file);
       if (logoInputRef.current) {
        logoInputRef.current.value = "";
      }
    }
  };
  
  const handleCrop = () => {
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
        const data = cropper.getData(true);
        setCropData({ width: data.width, height: data.height });
    }
  }

  const saveCroppedImage = () => {
     if (cropperRef.current?.cropper) {
      const croppedCanvas = cropperRef.current.cropper.getCroppedCanvas();
      const data = cropperRef.current.cropper.getData();
      setLogo({
        src: croppedCanvas.toDataURL("image/png"),
        width: Math.round(data.width),
        height: Math.round(data.height),
      });
      setImageToCrop(null); 
      toast({ title: "Logo atualizado com sucesso!" });
    }
  }

  const handleAspectRatioChange = (value: string) => {
    setAspectRatio(Number(value)); // NaN for "free"
  };

  
  const handlePrint = () => {
    if (!labelRef.current) {
       toast({ variant: "destructive", title: "Erro", description: "Referência da etiqueta não encontrada." });
      return;
    }
    const printWindow = window.open("", "", "height=600,width=800");
    if (printWindow) {
        const fontCSS = `
            @font-face {
                font-family: 'Roboto';
                src: url('${window.location.origin}/fonts/roboto/Roboto-Regular.woff2') format('woff2');
                font-weight: 400;
                font-style: normal;
            }
            @font-face {
                font-family: 'Roboto';
                src: url('${window.location.origin}/fonts/roboto/Roboto-Bold.woff2') format('woff2');
                font-weight: 700;
                font-style: normal;
            }
            body {
                font-family: 'Roboto', sans-serif;
                margin: 0;
                display: flex;
                justify-content: flex-start;
                align-items: flex-start;
            }
            @page {
                size: ${labelWidth}mm ${labelHeight}mm;
                margin: 0;
            }
            div { box-sizing: border-box; }
        `;
        printWindow.document.write(`<html><head><title>Imprimir Etiqueta</title><style>${fontCSS}</style></head><body>`);
        printWindow.document.write(labelRef.current.outerHTML);
        printWindow.document.write("</body></html>");
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => { printWindow.print(); printWindow.close(); }, 250);
    } else {
      toast({ variant: "destructive", title: "Erro", description: "Não foi possível abrir a janela de impressão." });
    }
  };
  
  const handlePreviewPdf = async () => {
    if (!labelRef.current) {
      toast({ variant: "destructive", title: "Erro", description: "Elemento da etiqueta não encontrado." });
      return;
    }
    try {
      const filter = (node: HTMLElement) => {
        return node.tagName !== 'LINK' || !(node as HTMLLinkElement).href.startsWith('https://fonts.googleapis.com');
      };

      const dataUrl = await toPng(labelRef.current, { cacheBust: true, filter });
      
      const pdf = new jsPDF({
        orientation: labelWidth > labelHeight ? "landscape" : "portrait",
        unit: "mm",
        format: [labelWidth, labelHeight],
      });

      pdf.addImage(dataUrl, "PNG", 0, 0, labelWidth, labelHeight);
      
      window.open(pdf.output("bloburl"), "_blank");

    } catch (err) {
      console.error(err);
      if (err instanceof Error && err.message.includes('CORS')) {
         toast({ variant: "destructive", title: "Erro de CORS", description: "Não foi possível carregar recursos externos para gerar o PDF." });
      } else {
        toast({ variant: "destructive", title: "Erro ao gerar PDF", description: "Não foi possível criar a pré-visualização." });
      }
    }
  };


  if (!asset) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <ModalHeader />
            <DialogTitle>Gerar Etiqueta de Patrimônio</DialogTitle>
            <DialogDescription>
              Personalize, edite o logo e imprima a etiqueta para o item selecionado.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 py-4">
            {/* Coluna de Customização */}
            <div className="space-y-4">
              <h3 className="font-semibold">1. Ajustes da Etiqueta</h3>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <Label htmlFor="label-width">Largura (mm)</Label>
                    <Input id="label-width" type="number" value={labelWidth} onChange={(e) => setLabelWidth(Number(e.target.value))} />
                  </div>
                  <div>
                    <Label htmlFor="label-height">Altura (mm)</Label>
                    <Input id="label-height" type="number" value={labelHeight} onChange={(e) => setLabelHeight(Number(e.target.value))} />
                  </div>
              </div>
              <div>
                <Label htmlFor="custom-text">Texto do Cabeçalho</Label>
                <Input id="custom-text" value={customText} onChange={(e) => setCustomText(e.target.value.toUpperCase())} />
              </div>
              <div>
                <Label>Tipo de Código</Label>
                <RadioGroup value={codeType} onValueChange={(v: "qrcode" | "barcode") => setCodeType(v)} className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center space-x-2"><RadioGroupItem value="qrcode" id="type-qr" /><Label htmlFor="type-qr">QR Code</Label></div>
                  <div className="flex items-center space-x-2"><RadioGroupItem value="barcode" id="type-barcode" /><Label htmlFor="type-barcode">Código de Barras</Label></div>
                </RadioGroup>
              </div>
              <Separator />
               <div className="text-sm text-muted-foreground space-y-2">
                <p><span className="font-semibold">Patrimônio:</span> {asset.patrimonio || "N/A"}</p>
                <p><span className="font-semibold">Descrição:</span> {asset.descricao}</p>
              </div>
            </div>

            {/* Coluna de Edição de Logo */}
            <div className="space-y-4">
               <h3 className="font-semibold">2. Edição do Logo</h3>
               <div className="space-y-2">
                <Button variant="outline" onClick={() => logoInputRef.current?.click()} className="w-full">
                    <Upload className="mr-2 h-4 w-4" /> Carregar Imagem
                </Button>
                <input ref={logoInputRef} id="logo-upload" type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
              </div>
              {imageToCrop && (
                <div className="p-4 border rounded-lg space-y-4">
                  <div className="w-full h-[250px] bg-muted">
                    <Cropper
                      src={imageToCrop}
                      style={{ height: "100%", width: "100%" }}
                      aspectRatio={aspectRatio}
                      guides={true}
                      viewMode={1}
                      dragMode="move"
                      responsive={true}
                      background={false}
                      autoCropArea={0.8}
                      checkOrientation={false}
                      ref={cropperRef}
                      crop={handleCrop}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Proporção</Label>
                     <Select onValueChange={handleAspectRatioChange} defaultValue={String(aspectRatio)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a proporção" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={String(NaN)}>Livre</SelectItem>
                          <SelectItem value={String(1 / 1)}>1:1 (Quadrado)</SelectItem>
                          <SelectItem value={String(4 / 3)}>4:3</SelectItem>
                          <SelectItem value={String(16 / 9)}>16:9</SelectItem>
                        </SelectContent>
                      </Select>
                  </div>
                  {cropData && isNaN(aspectRatio) && (
                      <div className="text-xs text-muted-foreground text-center">
                        Dimensões: {Math.round(cropData.width)}px x {Math.round(cropData.height)}px
                      </div>
                  )}

                  <div className="flex gap-2">
                      <Button variant="outline" className="w-full" onClick={() => setImageToCrop(null)}>Cancelar</Button>
                      <Button className="w-full" onClick={saveCroppedImage}>Salvar Logo</Button>
                  </div>
                </div>
              )}
               {logo && !imageToCrop && (
                <div className="text-center p-4 border rounded-lg space-y-2">
                    <p className="text-sm font-medium">Logo carregado:</p>
                    <div className="flex items-center justify-center gap-2 p-1 rounded-md">
                        <img src={logo.src} alt="Preview" className="max-h-20 rounded-md object-contain bg-white border p-1" />
                        <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={() => setLogo(null)} title="Remover logo"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                </div>
                )}
            </div>

            {/* Coluna de Preview */}
            <div className="space-y-4">
              <h3 className="font-semibold">3. Pré-visualização</h3>
              <div className="flex flex-col items-center justify-center bg-muted/50 p-4 rounded-lg min-h-[200px]">
                <div id="label-preview-wrapper">
                    <AssetLabel
                        ref={labelRef}
                        asset={asset}
                        logo={logo}
                        customText={customText}
                        codeType={codeType}
                        labelWidth={labelWidth}
                        labelHeight={labelHeight}
                    />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>
              Fechar
            </Button>
             <Button variant="secondary" onClick={handlePreviewPdf}>
              <FileScan className="mr-2 h-4 w-4" />
              Visualizar PDF
            </Button>
            <Button onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Imprimir Etiqueta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
