
"use client";

import type { Asset } from "@/types";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, Trash2, User } from "lucide-react";
import { format } from 'date-fns';

interface AssetCardProps {
  asset: Asset;
  onSelect: (asset: Asset) => void;
  onDelete?: (asset: Asset) => void;
}

export default function AssetCard({ asset, onSelect, onDelete }: AssetCardProps) {
  const getStatusVariant = (status: string) => {
    const lowerStatus = status.toLowerCase();
    if (lowerStatus === "em uso") return "default";
    if (lowerStatus === "baixado") return "destructive";
    return "secondary";
  };
  
  const handleDelete = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (onDelete) {
          onDelete(asset);
      }
  };
  
  const formattedDate = asset.updatedAt ? format(new Date(asset.updatedAt), 'dd/MM/yy HH:mm') : null;

  return (
    <Card
      onClick={() => onSelect(asset)}
      className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary active:border-primary h-full flex flex-col"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onSelect(asset); }}
    >
      <CardContent className="p-3 flex-grow relative">
          {onDelete && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive h-8 w-8 absolute top-2 right-2 z-10"
                  onClick={handleDelete}
                  aria-label="Excluir item"
              >
                  <Trash2 className="h-4 w-4" />
              </Button>
          )}
          <div className="flex justify-between items-start gap-2">
            <span className="font-bold text-lg truncate max-w-[calc(100%-4rem)]">{asset.patrimonio || "Sem Plaqueta"}</span>
            <Badge variant={getStatusVariant(asset.situacao)} className="shrink-0">{asset.situacao}</Badge>
          </div>
          <p className="text-sm font-medium mt-2 truncate">{asset.descricao}</p>
          <div className="text-xs text-muted-foreground space-y-1 mt-2">
              <p className="truncate"><span className="font-semibold">Local:</span> {asset.localizacao}</p>
              <p className="truncate"><span className="font-semibold">Organograma:</span> {asset.organograma}</p>
          </div>
      </CardContent>
      <CardFooter className="p-2 pt-0 mt-auto flex justify-between items-center">
            <Button variant="link" className="text-primary p-0 h-auto" onClick={() => onSelect(asset)}>
              Ver detalhes
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
            {asset.lastModifiedBy && formattedDate && (
                 <div className="text-xs text-muted-foreground flex items-center gap-1">
                    <User className="h-3 w-3"/>
                    <span className="truncate">{asset.lastModifiedBy}</span>
                    <span>{formattedDate}</span>
                </div>
            )}
      </CardFooter>
    </Card>
  );
}
