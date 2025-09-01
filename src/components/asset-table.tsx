
"use client";

import * as React from "react";
import type { Asset } from "@/types";
import { useVirtualizer } from '@tanstack/react-virtual';
import { useIsMobile } from "@/hooks/use-mobile";
import { NewAssetPrompt } from "./new-asset-prompt";
import { Skeleton } from "./ui/skeleton";
import AssetItem from "./asset-item";
import AssetCard from "./asset-card";
import { Table, TableBody, TableHeader } from "./ui/table";

interface AssetTableProps {
  assets: Asset[];
  onSelectAsset: (asset: Asset) => void;
  hasSearched: boolean;
  searchTerm: string;
  onRegisterNew: () => void;
  isSearching: boolean;
}

export function AssetTable({ assets, onSelectAsset, hasSearched, searchTerm, onRegisterNew, isSearching }: AssetTableProps) {
  const isMobile = useIsMobile();
  const searchPromptMessage = "Digite na barra acima ou escaneie um código para pesquisar.";
  
  const parentRef = React.useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: assets.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => isMobile ? 158 : 64, // Altura do Card para mobile, do Item para desktop
    overscan: 10,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  const renderContent = () => {
    if (isSearching) {
      return (
        <div className="p-4 space-y-3">
          {[...Array(5)].map((_, i) => (
             <Skeleton key={i} className="h-[64px] w-full rounded-md" />
          ))}
        </div>
      );
    }
    
    if (!hasSearched) {
      return <div className="p-6 text-center text-muted-foreground">{searchPromptMessage}</div>;
    }
    
    if (hasSearched && assets.length === 0) {
        return <NewAssetPrompt searchTerm={searchTerm} onRegisterNew={onRegisterNew} isMobile={isMobile} />;
    }

    if (isMobile) {
      return (
        <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative', display: 'block' }}>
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
                className="p-2"
              >
                <AssetCard asset={asset} onSelect={onSelectAsset} />
              </div>
            );
          })}
        </div>
      );
    }
    
    return (
        <Table>
             <TableHeader className="sticky top-0 z-10 bg-muted">
                <tr className="flex w-full items-center gap-2 px-3 py-2 text-sm font-semibold">
                    <th className="w-[15%] truncate text-left">Patrimônio</th>
                    <th className="w-[30%] truncate text-left">Descrição</th>
                    <th className="w-[20%] truncate text-left">Organograma</th>
                    <th className="w-[15%] truncate text-left">Localização</th>
                    <th className="w-[10%] truncate text-left">Situação</th>
                    <th className="w-[10%] truncate text-right">Ações</th>
                </tr>
            </TableHeader>
            <TableBody style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative', display: 'block' }}>
                {virtualItems.map((virtualItem) => {
                    const asset = assets[virtualItem.index];
                    return (
                    <tr
                        key={virtualItem.key}
                        style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        transform: `translateY(${virtualItem.start}px)`,
                        }}
                    >
                        <td className="w-full">
                        <AssetItem asset={asset} onSelect={onSelectAsset} />
                        </td>
                    </tr>
                    );
                })}
            </TableBody>
        </Table>
    );
  };

  return (
    <div ref={parentRef} className="h-[calc(100vh-28rem)] overflow-y-auto">
      {renderContent()}
    </div>
  );
}
