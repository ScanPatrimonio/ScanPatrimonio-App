
"use client";

import type { Asset } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Trash2 } from "lucide-react";

interface AssetItemProps {
  asset: Asset;
  onSelect: (asset: Asset) => void;
  onDelete?: (asset: Asset) => void;
}

export default function AssetItem({ asset, onSelect, onDelete }: AssetItemProps) {
    const getStatusVariant = (status: string) => {
        const lowerStatus = status.toLowerCase();
        if (lowerStatus === "em uso") return "default";
        if (lowerStatus === "baixado") return "destructive";
        return "secondary";
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete?.(asset);
    };

    return (
        <div 
            onClick={() => onSelect(asset)}
            className="flex w-full items-center p-3 gap-2 hover:bg-primary/20 cursor-pointer"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { 
                if (e.key === "Enter" || e.key === " ") onSelect(asset);
            }}
        >
            {/* Colunas alinhadas com o cabeçalho */}
            <div className="w-[15%] truncate">{asset.patrimonio || "Sem Plaqueta"}</div>
            <div className="w-[30%] truncate">{asset.descricao}</div>
            <div className="w-[20%] truncate text-muted-foreground">{asset.organograma}</div>
            <div className="w-[15%] truncate text-muted-foreground">{asset.localizacao}</div>
            <div className="w-[10%]">
                <Badge variant={getStatusVariant(asset.situacao)} className="truncate">
                {asset.situacao}
                </Badge>
            </div>
            {/* Ações: Botão compacto */}
            <div className="w-[10%] flex justify-end gap-1">
                {onDelete && (
                    <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive h-8 w-8"
                    onClick={handleDelete}
                    aria-label="Excluir item"
                    >
                    <Trash2 className="h-4 w-4" />
                    </Button>
                )}
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-primary"
                    onClick={() => onSelect(asset)}
                >
                    <ArrowRight size={16} />
                </Button>
            </div>
        </div>
    );
}
