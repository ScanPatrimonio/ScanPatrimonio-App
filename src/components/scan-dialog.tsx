
"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Zap, ZapOff, Upload, CameraOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Html5Qrcode } from "html5-qrcode";
import { ModalHeader } from './modal-header';
import { useModalContext } from "@/contexts/modal-context";

interface ScanDialogProps {
  modalKey: string;
  onScanSuccess: (decodedText: string) => void;
  onScanError: (errorMessage: string) => void;
}

type Point = { x: number; y: number };
type CapturedCodeBounds = {
  topLeft: Point;
  topRight: Point;
  bottomLeft: Point;
  bottomRight: Point;
};

const qrcodeRegionId = "html5qr-code-full-region";

export function ScanDialog({
  modalKey,
  onScanSuccess,
  onScanError,
}: ScanDialogProps) {
  const { toast } = useToast();
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen(modalKey);

  const scannerRef = React.useRef<Html5Qrcode | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const [isFlashOn, setIsFlashOn] = React.useState(false);
  const [isFlashSupported, setIsFlashSupported] = React.useState(false);
  const [setupError, setSetupError] = React.useState<string | null>(null);
  const [capturedCodeBounds, setCapturedCodeBounds] = React.useState<CapturedCodeBounds | null>(null);

  const handleOpenChange = (open: boolean) => {
      if(!open) {
          closeModal(modalKey);
      }
  }

  React.useEffect(() => {
    if (!isOpen) {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().then(() => {
          scannerRef.current?.clear();
        }).catch(err => console.error("Failed to stop scanner on close:", err));
      }
      setCapturedCodeBounds(null); // Reset on close
      return;
    }

    let isMounted = true;
    
    import("html5-qrcode").then(({ Html5Qrcode }) => {
      if (!isMounted) return;

      const scanner = new Html5Qrcode(qrcodeRegionId, {
        verbose: false,
        useBarCodeDetectorIfSupported: true,
      });
      scannerRef.current = scanner;

      const successCallback = (decodedText: string, decodedResult: any) => {
        if (!isMounted) return;

        const videoEl = document.getElementById(`${qrcodeRegionId}-video`) as HTMLVideoElement;
        const containerRect = containerRef.current?.getBoundingClientRect();
        
        if (decodedResult?.result?.points && videoEl && containerRect) {
            const points = decodedResult.result.points;
            const videoWidth = videoEl.videoWidth;
            const videoHeight = videoEl.videoHeight;
            const containerWidth = containerRect.width;
            const containerHeight = containerRect.height;
            
            // Calculate scale factors
            const scaleX = containerWidth / videoWidth;
            const scaleY = containerHeight / videoHeight;

            setCapturedCodeBounds({
                topLeft: { x: points[0].x * scaleX, y: points[0].y * scaleY },
                topRight: { x: points[1].x * scaleX, y: points[1].y * scaleY },
                bottomLeft: { x: points[3].x * scaleX, y: points[3].y * scaleY },
                bottomRight: { x: points[2].x * scaleX, y: points[2].y * scaleY },
            });
        }
        
        // Use a timeout to show the capture animation before calling success
        setTimeout(() => {
          if (isMounted) {
              onScanSuccess(decodedText);
              closeModal(modalKey);
          }
        }, 300); // 300ms for animation
      };

      const startScanner = async () => {
        try {
          if (!isMounted) return;

          // Check if the DOM element is ready
          const regionEl = document.getElementById(qrcodeRegionId);
          if (!regionEl) {
             console.error("Scanner region not found in DOM.");
             setSetupError("Elemento do scanner não encontrado.");
             return;
          }

          setSetupError(null);

          // Stop any running scanner before starting a new one
          if (scannerRef.current && scannerRef.current.isScanning) {
            await scannerRef.current.stop();
          }
          
          const cameras = await Html5Qrcode.getCameras();
          if (!cameras || cameras.length === 0) {
            throw new Error("Nenhuma câmera foi encontrada no seu dispositivo.");
          }

          const rearCamera = cameras.find(c => c.label.toLowerCase().includes('back'));
          const cameraId = rearCamera ? rearCamera.id : cameras[0].id;

          await scanner.start(
            cameraId,
            { fps: 10 },
            successCallback,
            (errorMessage) => { /* Ignore common scanning errors */ }
          );
          
          if (!isMounted) return;

          const track = scanner.getRunningTrackCapabilities();
          if (track?.torch) {
            setIsFlashSupported(true);
          }

        } catch (err: any) {
          console.error("Erro ao inicializar o Scanner:", err);
          const friendlyError = "Não foi possível iniciar a câmera. Verifique as permissões do navegador ou tente usar uma imagem.";
          if (isMounted) {
            setSetupError(friendlyError);
            onScanError(err.message || "Erro desconhecido no scanner");
          }
        }
      };

      startScanner();

    }).catch(err => {
        console.error("Falha ao carregar a biblioteca html5-qrcode:", err);
        if (isMounted) {
            setSetupError("Não foi possível carregar a biblioteca do scanner.");
        }
    });
    
    return () => {
      isMounted = false;
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().then(() => {
            scannerRef.current?.clear();
        }).catch(err => {
          console.error("Erro ao parar o scanner:", err);
        });
      }
    };
  }, [isOpen, onScanSuccess, onScanError, modalKey, closeModal]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) return;
    const file = event.target.files[0];
    
    if (!scannerRef.current) {
        const { Html5Qrcode } = await import("html5-qrcode");
        scannerRef.current = new Html5Qrcode(qrcodeRegionId, { verbose: false });
    }

    try {
        const decodedText = await scannerRef.current.scanFile(file, false);
        onScanSuccess(decodedText);
        closeModal(modalKey);
    } catch (err) {
        console.error("Erro ao escanear arquivo:", err);
        toast({
            variant: "destructive",
            title: "Erro ao Ler Imagem",
            description: "Não foi possível encontrar um QR code na imagem selecionada.",
        });
    } finally {
        if(fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const toggleFlash = async () => {
    if (scannerRef.current && isFlashSupported) {
      try {
        await scannerRef.current.applyVideoConstraints({
          advanced: [{ torch: !isFlashOn }],
        });
        setIsFlashOn(!isFlashOn);
      } catch (err: any) {
        console.error("Erro ao alternar flash:", err);
        toast({ variant: "destructive", title: "Erro no Flash", description: "Não foi possível controlar o flash da câmera." });
      }
    }
  };
  
  const getCornerStyle = (corner: keyof CapturedCodeBounds) => {
    if (!capturedCodeBounds) return {};
    const bounds = capturedCodeBounds;
    switch(corner) {
      case 'topLeft': return { top: `${bounds.topLeft.y}px`, left: `${bounds.topLeft.x}px`, borderTopWidth: '3px', borderLeftWidth: '3px' };
      case 'topRight': return { top: `${bounds.topRight.y}px`, left: `${bounds.topRight.x}px`, borderTopWidth: '3px', borderRightWidth: '3px' };
      case 'bottomLeft': return { top: `${bounds.bottomLeft.y}px`, left: `${bounds.bottomLeft.x}px`, borderBottomWidth: '3px', borderLeftWidth: '3px' };
      case 'bottomRight': return { top: `${bounds.bottomRight.y}px`, left: `${bounds.bottomRight.x}px`, borderBottomWidth: '3px', borderRightWidth: '3px' };
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="p-0 gap-0 max-h-screen">
        <DialogHeader className="p-6 pb-2">
          <ModalHeader />
          <DialogTitle>Escanear Patrimônio</DialogTitle>
          <DialogDescription>
            Aponte a câmera para o QR code ou envie uma imagem.
          </DialogDescription>
        </DialogHeader>

        <div className="relative w-full p-4 pt-0 flex justify-center">
          <div 
            ref={containerRef}
            className="relative w-full aspect-square max-h-[80vh] rounded-lg overflow-hidden bg-black border"
          >
            <div
              id={qrcodeRegionId}
              className="w-full h-full flex items-center justify-center"
            />
            {setupError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 text-destructive z-10 bg-black/80 backdrop-blur-sm">
                <CameraOff className="h-12 w-12 mb-4" />
                <p className="font-bold">Erro na Câmera</p>
                <p className="text-sm text-white/70">{setupError}</p>
              </div>
            )}
            <div className="scanner-overlay">
                {!capturedCodeBounds && !setupError && (
                  <>
                    <div className="scanner-snake snake-1"></div>
                    <div className="scanner-snake snake-2"></div>
                    <div className="scanner-snake snake-3"></div>
                    <div className="scanner-snake snake-4"></div>
                    <div className="scanner-border top pulse"></div>
                    <div className="scanner-border right pulse"></div>
                    <div className="scanner-border bottom pulse"></div>
                    <div className="scanner-border left pulse"></div>
                  </>
                )}

                <div className="scanner-corner top-left" style={getCornerStyle('topLeft')}></div>
                <div className="scanner-corner top-right" style={getCornerStyle('topRight')}></div>
                <div className="scanner-corner bottom-left" style={getCornerStyle('bottomLeft')}></div>
                <div className="scanner-corner bottom-right" style={getCornerStyle('bottomRight')}></div>
            </div>
          </div>
          {isFlashSupported && !setupError && (
            <Button
              size="icon"
              onClick={toggleFlash}
              className="absolute bottom-6 right-6 z-30 rounded-full bg-background/50 backdrop-blur-sm"
              aria-label={isFlashOn ? "Desligar flash" : "Ligar flash"}
            >
              {isFlashOn ? <ZapOff className="h-5 w-5" /> : <Zap className="h-5 w-5" />}
            </Button>
          )}
        </div>
        
        <DialogFooter className="p-4 border-t">
          <Button variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4"/>
            Enviar Imagem
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
