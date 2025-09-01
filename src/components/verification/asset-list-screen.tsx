
"use client";

import * as React from "react";
import type { Asset } from "@/types";
import { useVirtualizer } from '@tanstack/react-virtual';
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { FileSpreadsheet, FileCode, FileDigit, X, Search, PlusCircle, MapPin, Edit, Scan, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { exportToPDF, exportToXLSX, exportToCSV, exportToTXT, exportToDOCX } from "@/lib/export-helpers";
import AssetCard from "../asset-card";
import AssetItem from "../asset-item";
import { Label } from "../ui/label";
import { NewAssetPromptDialog } from "../new-asset-prompt-dialog";
import { useVerificationContext } from "@/contexts/verification-context";
import { ModalHeader } from "../modal-header";


interface AssetListScreenProps {
  title: string;
  assets: Asset[];
  totalAssetsCount: number;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  onAssetClick: (asset: Asset) => void;
  onAssetDelete: (asset: Asset) => void;
  onRegisterUntagged: () => void;
  onRegisterNew: () => void;
  onChangeLocation: () => void;
  onScanRequest: () => void;
  onClose: () => void;
}

export function AssetListScreen({ 
    title, 
    assets, 
    totalAssetsCount,
    searchTerm,
    setSearchTerm,
    onAssetClick,
    onAssetDelete, 
    onRegisterUntagged,
    onRegisterNew,
    onChangeLocation,
    onScanRequest,
    onClose,
}: AssetListScreenProps) {
  const { toast } = useToast();
  const { verificationContext } = useVerificationContext();
  const isMobile = useIsMobile();
  
  const parentRef = React.useRef<HTMLDivElement>(null);
  
  const rowVirtualizer = useVirtualizer({
    count: assets.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => isMobile ? 158 : 64, 
    overscan: 10,
  });

  const handleExport = (exportType: "pdf" | "xlsx" | "csv" | "txt" | "docx") => {
    if (assets.length === 0) {
      toast({ variant: "destructive", title: "Nenhum dado para exportar" });
      return;
    }
    const exportFunc = { pdf: exportToPDF, xlsx: exportToXLSX, csv: exportToCSV, txt: exportToTXT, docx: exportToDOCX };
    exportFunc[exportType](assets);
    toast({ title: "Relatório Gerado com Sucesso!", description: `Seu arquivo ${exportType.toUpperCase()} está pronto.` });
  };
  
  const exportButtons = [
    { type: 'pdf', icon: FileDigit, label: 'PDF' },
    { type: 'xlsx', icon: FileSpreadsheet, label: 'XLSX' },
    { type: 'docx', icon: FileCode, label: 'DOCX' },
  ] as const;

  const renderListContent = () => {
        if (totalAssetsCount === 0) {
            return (
                <div className="h-full flex items-center justify-center text-muted-foreground p-6 text-center">
                    Nenhum bem encontrado para este filtro.
                </div>
            );
        }
        if (totalAssetsCount > 0 && assets.length === 0 && searchTerm) {
            return (
                <NewAssetPromptDialog 
                    searchTerm={searchTerm} 
                    onRegisterNew={onRegisterNew} 
                    isMobile={isMobile}
                />
            );
        }

        const virtualItems = rowVirtualizer.getVirtualItems();
        const showDeleteAction = title === "Bens sem Plaqueta";
        
        if (isMobile) {
            return (
                <div 
                    style={{ 
                        height: `${rowVirtualizer.getTotalSize()}px`, 
                        width: '100%', 
                        position: 'relative' 
                    }}
                >
                    {virtualItems.map((virtualItem) => {
                        const asset = assets[virtualItem.index];
                        return (
                            <div
                                key={virtualItem.key}
                                style={{
                                    position: 'absolute',
                                    top: `${virtualItem.start}px`,
                                    left: 0,
                                    width: '100%',
                                    height: `${virtualItem.size}px`,
                                }}
                                className="p-2 min-h-[158px]"
                            >
                                <AssetCard 
                                    asset={asset} 
                                    onSelect={() => onAssetClick(asset)} 
                                    onDelete={showDeleteAction ? onAssetDelete : undefined}
                                />
                            </div>
                        );
                    })}
                </div>
            );
        }

    return (
      <div className="w-full">
         <div className="flex w-full bg-muted px-2 py-2 border-b text-sm font-medium sticky top-0 z-10 gap-2">
            <div className="w-[15%] truncate">Patrimônio</div>
            <div className="w-[30%] truncate">Descrição</div>
            <div className="w-[20%] truncate">Organograma</div>
            <div className="w-[15%] truncate">Localização</div>
            <div className="w-[10%] truncate">Situação</div>
            <div className="w-[10%] truncate text-right">Ações</div>
        </div>
        <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative', width: '100%' }}>
            {virtualItems.map((virtualItem) => {
                const asset = assets[virtualItem.index];
                return (
                    <div
                        key={virtualItem.key}
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            transform: `translateY(${virtualItem.start}px)`,
                        }}
                    >
                        <AssetItem
                            asset={asset}
                            onSelect={() => onAssetClick(asset)}
                            onDelete={showDeleteAction ? onAssetDelete : undefined}
                        />
                    </div>
                );
            })}
        </div>
      </div>
    );
  };

  return (
      <DialogContent className="max-w-7xl h-[90vh] flex flex-col p-0">
          <DialogHeader className="p-6 pb-4 border-b">
            <ModalHeader />
            <DialogTitle className="text-xl">{title}</DialogTitle>
            <DialogDescription>
              {searchTerm 
                ? `Encontrados ${assets.length} itens para "${searchTerm}"` 
                : `Mostrando ${assets.length} de ${totalAssetsCount} itens`}
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-4 flex flex-col gap-4 border-b">
            {verificationContext && (
                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-4">
                        <Label>Local da Verificação</Label>
                        <Button variant="outline" size="sm" onClick={onChangeLocation}>
                            <Edit className="mr-2 h-3 w-3"/>
                            Alterar Localização
                        </Button>
                    </div>
                    <div className="text-sm p-3 bg-muted rounded-md space-y-1">
                        <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                            <div>
                                <span className="font-medium text-muted-foreground">Organograma: </span>
                                <span className="font-semibold text-foreground">{verificationContext.organograma}</span>
                            </div>
                        </div>
                         <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-transparent shrink-0 mt-0.5" />
                            <div>
                                <span className="font-medium text-muted-foreground">Localização: </span>
                                <span className="font-semibold text-foreground">{verificationContext.localizacao}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <div className="flex items-center gap-2">
                <div className="relative flex-grow">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por patrimônio, descrição..."
                    className="pl-10 pr-10 w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <Button variant="ghost" size="icon" onClick={() => setSearchTerm("")} className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8">
                      <X className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>
                {title !== "Bens sem Plaqueta" && (
                    <Button className="shrink-0" onClick={onScanRequest}>
                        <Scan className="mr-2 h-4 w-4" />
                        Escanear
                    </Button>
                )}
                {title === "Bens sem Plaqueta" && (
                  <Button onClick={onRegisterUntagged} className="shrink-0">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Registrar
                  </Button>
                )}
            </div>
          </div>
          
          <div ref={parentRef} className="flex-1 min-h-0 overflow-y-auto">
             {renderListContent()}
          </div>

          <DialogFooter className="flex-wrap justify-between gap-4 p-6 border-t bg-background">
            <div className="flex flex-wrap gap-2">
              {exportButtons.map(({ type, icon: Icon, label }) => (
                <Button key={type} variant="outline" size="sm" onClick={() => handleExport(type as "pdf" | "xlsx" | "docx")} disabled={assets.length === 0}>
                  <Icon className="mr-2 h-4 w-4" /> {label}
                </Button>
              ))}
            </div>
            <Button variant="outline" onClick={onClose}>
                <X className="mr-2 h-4 w-4"/> Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
  );
}
