
"use client";

import * as React from "react";
import type { Asset } from "@/types";
import { useLiveQuery } from 'dexie-react-hooks';
import Dexie from 'dexie';
import { db, runMigration, normalizeString } from "@/db/db";
import { useAuth } from "./auth-context";

// The return type of our hook, which includes the state and the updater functions.
type AssetsContextType = {
  assets: Asset[];
  addOrUpdateAsset: (asset: Asset | Omit<Asset, 'id'>) => Promise<string | undefined>;
  bulkAddOrUpdateAssets: (assetsToProcess: (Asset | Omit<Asset, 'id'>)[]) => Promise<void>;
  processImport: (parsedAssets: Omit<Asset, 'id'>[]) => { newAssets: Omit<Asset, 'id'>[]; assetsToUpdate: Asset[]; };
  deleteAsset: (assetId: string) => Promise<void>;
  resetAllAssets: () => Promise<void>;
  listUniqueField: (fieldName: 'organograma' | 'localizacao' | 'descricao') => string[];
  isLoading: boolean;
};

// Create the context with a null default value.
const AssetsContext = React.createContext<AssetsContextType | null>(null);

// The provider component that will wrap our app.
export function AssetsProvider({ children }: { children: React.ReactNode }) {
  const [isMigrating, setIsMigrating] = React.useState(true);
  const { user } = useAuth();

  // Run migration on mount
  React.useEffect(() => {
    const doMigration = async () => {
      await runMigration();
      setIsMigrating(false);
    };
    doMigration();
  }, []);
  
  // Use live query to keep assets in sync with IndexedDB
  const assets = useLiveQuery(() => db.patrimonios.toArray(), [], []);

  // isLoading is a combination of the migration and the initial loading of the live query.
  // The screen should only show if migration is happening AND we don't have assets yet.
  const isLoading = isMigrating && assets === undefined;

  const addOrUpdateAsset = async (asset: Asset | Omit<Asset, 'id'>) => {
    const { fotoUrl, fotoOriginalUrl, ...assetData } = asset as Asset;

    const hasPhoto = !!(fotoUrl || fotoOriginalUrl);
    
    const patrimonio = 'patrimonio' in assetData ? assetData.patrimonio : null;
    let existingAsset: Asset | undefined;
    if ('id' in assetData && assetData.id) {
        existingAsset = await db.patrimonios.get(assetData.id);
    }
    if (!existingAsset && patrimonio) {
        existingAsset = await db.patrimonios.where("patrimonio").equals(patrimonio).first();
    }

    const idToUse = existingAsset?.id || ('id' in assetData ? assetData.id : `local-${Date.now()}`);
    
    if (hasPhoto) {
        await db.imagens.put({ 
            id: idToUse, 
            fotoUrl: fotoUrl, 
            fotoOriginalUrl: fotoOriginalUrl 
        });
    }
    
    const finalAsset: Asset = {
        ...(existingAsset || {}),
        ...assetData,
        id: idToUse,
        hasPhoto: hasPhoto || existingAsset?.hasPhoto || false,
        updatedAt: new Date(),
        lastModifiedBy: user?.name,
    };
    
    await db.patrimonios.put(finalAsset);

    if (finalAsset.organograma) {
      await db.organogramas.add({ nome: finalAsset.organograma, nomeNormalized: normalizeString(finalAsset.organograma) }).catch(() => {});
    }
    if (finalAsset.localizacao) {
      await db.localizacoes.add({ nome: finalAsset.localizacao, nomeNormalized: normalizeString(finalAsset.localizacao) }).catch(() => {});
    }
    
    return idToUse;
  };
  
  const bulkAddOrUpdateAssets = async (assetsToProcess: (Asset | Omit<Asset, 'id'>)[]) => {
    try {
        const assetsWithAudit = assetsToProcess.map((asset, index) => {
            if ('id' in asset && asset.id) return { ...asset, updatedAt: new Date(), lastModifiedBy: user?.name } as Asset;
            return { ...asset, id: `import-${Date.now()}-${index}`, updatedAt: new Date(), lastModifiedBy: user?.name };
        });

        const organogramas = new Set<string>();
        const localizacoes = new Set<string>();
        assetsWithAudit.forEach(asset => {
            if (asset.organograma) organogramas.add(asset.organograma);
            if (asset.localizacao) localizacoes.add(asset.localizacao);
        });

        await db.transaction('rw', db.patrimonios, db.organogramas, db.localizacoes, async () => {
            await db.organogramas.bulkPut(
                Array.from(organogramas).map(nome => ({ nome, nomeNormalized: normalizeString(nome) }))
            ).catch(Dexie.BulkError, e => console.warn("Alguns organogramas já existiam.", e.failures.length));

            await db.localizacoes.bulkPut(
                Array.from(localizacoes).map(nome => ({ nome, nomeNormalized: normalizeString(nome) }))
            ).catch(Dexie.BulkError, e => console.warn("Algumas localizações já existiam.", e.failures.length));
            
            await db.patrimonios.bulkPut(assetsWithAudit);
        });
    } catch (error: any) {
        console.error("Erro na importação em lote:", error);
        let errorMessage = "Ocorreu um erro desconhecido durante a importação.";
        if (error instanceof Dexie.BulkError) {
             const firstFailure = error.failures[0];
             errorMessage = `A importação falhou. ${error.failures.length} itens apresentaram problema. Ex: ${firstFailure.message}. Corrija o arquivo e tente novamente.`;
        } else if (error.message) {
            errorMessage = error.message;
        }
        // Re-throw a user-friendly error to be caught by the UI
        throw new Error(errorMessage);
    }
  };


  const processImport = (parsedAssets: Omit<Asset, 'id'>[]) => {
      const currentAssets = assets || [];
      const assetsToUpdate: Asset[] = [];
      const newAssets: Omit<Asset, 'id'>[] = [];
      const currentPatrimonios = new Map(currentAssets.map(a => [a.patrimonio, a]));

      parsedAssets.forEach(pAsset => {
        if (!pAsset.patrimonio) return;

        const existing = currentPatrimonios.get(pAsset.patrimonio);
        if(existing) {
            assetsToUpdate.push({ ...existing, ...pAsset });
        } else {
            newAssets.push({ ...pAsset, isVerified: false });
        }
      });
      
      return { newAssets, assetsToUpdate };
  };

  const deleteAsset = async (assetId: string) => {
    await db.imagens.delete(assetId);
    await db.patrimonios.delete(assetId);
  };
  
  const resetAllAssets = async () => {
    try {
      db.close();
      sessionStorage.setItem('perform_db_reset', 'true');
      window.location.href = '/login?reset=true';
    } catch (error) {
      console.error("Failed to set reset flag:", error);
    }
  };
  
  const listUniqueField = (fieldName: 'organograma' | 'localizacao' | 'descricao'): string[] => {
    if (!assets) return [];
    const values = new Set(assets.map(a => a[fieldName]).filter(Boolean) as string[]);
    return Array.from(values).sort();
  };

  const contextValue = {
    assets: assets || [],
    addOrUpdateAsset,
    bulkAddOrUpdateAssets,
    processImport,
    deleteAsset,
    resetAllAssets,
    listUniqueField,
    isLoading,
  };

  return (
    <AssetsContext.Provider value={contextValue}>
      {children}
    </AssetsContext.Provider>
  );
}

export function useAssetsContext() {
  const context = React.useContext(AssetsContext);
  if (context === null) {
    throw new Error("useAssetsContext must be used within an AssetsProvider");
  }
  return context;
}
