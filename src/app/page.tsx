
"use client";

import * as React from "react";
import type { Asset } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { useAssetsContext } from "@/contexts/assets-context";
import { useVerificationContext } from "@/contexts/verification-context";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { useModalContext } from "@/contexts/modal-context";

import { MainHeader } from "@/components/main-header";
import { AssetTable } from "@/components/asset-table";
import { ImportDialog } from "@/components/import-dialog";
import { ScanDialog } from "@/components/scan-dialog";
import { UpdateConfirmationDialog } from "@/components/update-confirmation-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Search, X, ClipboardCheck, AlertTriangle, BadgeX, ClipboardList, Loader2, Image as ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LabelDialog } from "@/components/label-dialog";
import { FilteredAssetsDialog } from "@/components/filtered-assets-dialog";
import { ReportDialog } from "@/components/report-dialog";
import { ResetConfirmationDialog } from "@/components/reset-confirmation-dialog";
import { AssetDetailSheet } from "@/components/asset-detail-sheet";

function WelcomeScreen({ userName }: { userName: string }) {
  const [greeting, setGreeting] = React.useState("");

  React.useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) {
      setGreeting("Bom dia");
    } else if (hour < 18) {
      setGreeting("Boa tarde");
    } else {
      setGreeting("Boa noite");
    }
  }, []);


  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-background animate-fadeOut animation-delay-3s">
      <div className="text-center animate-slideUpAndFadeIn">
        <h1 className="text-4xl font-bold">{greeting}, {userName}!</h1>
        <p className="text-lg text-muted-foreground">Bem-vindo(a) de volta ao ScanPatrimônio.</p>
      </div>
      <style jsx>{`
        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; visibility: hidden; }
        }
        @keyframes slideUpAndFadeIn {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-fadeOut { animation: fadeOut 0.5s ease-out forwards; }
        .animate-slideUpAndFadeIn { animation: slideUpAndFadeIn 0.8s ease-out forwards; }
        .animation-delay-3s { animation-delay: 3s; }
      `}</style>
    </div>
  );
}


export function HomePageContent() {
  const { toast } = useToast();
  const { user, logout, showWelcome, setShowWelcome } = useAuth();
  const {
    assets,
    addOrUpdateAsset,
    bulkAddOrUpdateAssets,
    processImport,
    deleteAsset,
    resetAllAssets,
    isLoading: isAssetsLoading,
  } = useAssetsContext();
  
  const { filteredAssetsForDialog, setFilteredAssetsForDialog } = useVerificationContext();
  const { openModal, closeModal, isModalOpen } = useModalContext();

  const [importConfirmation, setImportConfirmation] = React.useState<{ assetsToUpdate: Asset[]; newAssets: Omit<Asset, 'id'>[] } | null>(null);
  
  const [assetForDetails, setAssetForDetails] = React.useState<Asset | null>(null);
  const [assetForLabel, setAssetForLabel] = React.useState<Asset | null>(null);
  
  const [searchTerm, setSearchTerm] = React.useState("");
  const [isSearching, setIsSearching] = React.useState(false);
  const [filteredAssets, setFilteredAssets] = React.useState<Asset[]>([]);
  const [hasSearched, setHasSearched] = React.useState(false);
  const [scannedCode, setScannedCode] = React.useState<string | null>(null);

  const [isCreatingNewFromSearch, setIsCreatingNewFromSearch] = React.useState(false);

  const searchTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

   React.useEffect(() => {
    if (showWelcome) {
      const timer = setTimeout(() => {
        setShowWelcome(false);
      }, 3500); // Duração da tela de boas-vindas
      return () => clearTimeout(timer);
    }
  }, [showWelcome, setShowWelcome]);
  
  const performSearch = React.useCallback((term: string) => {
    setIsSearching(true);
    setHasSearched(term.trim() !== '');

    if (term.trim() === '') {
      setFilteredAssets([]);
      setIsSearching(false);
      return;
    }

    const searchTermLower = term.toLowerCase();
    const normalizedPatrimonio = (patrimonio: string) => (patrimonio || "").replace(/^0+/, '');
    const normalizedSearchTerm = normalizedPatrimonio(searchTermLower);
    
    const results = assets.filter(asset => {
      const patrimonioMatches = normalizedPatrimonio((asset.patrimonio || "").toLowerCase()).includes(normalizedSearchTerm);
      const descriptionMatches = (asset.descricao || "").toLowerCase().includes(searchTermLower);
      const locationMatches = (asset.localizacao || "").toLowerCase().includes(searchTermLower);
      const situationMatches = (asset.situacao || "").toLowerCase().includes(searchTermLower);

      return patrimonioMatches || descriptionMatches || locationMatches || situationMatches;
    });

    setFilteredAssets(results);
    setIsSearching(false);
  }, [assets]);

  React.useEffect(() => {
    if (scannedCode) {
      setSearchTerm(scannedCode);
      performSearch(scannedCode);
      setScannedCode(null);
    }
  }, [scannedCode, performSearch]);

  const handleScanSuccess = (decodedText: string) => {
    closeModal('scan');
    setScannedCode(decodedText);
  };
  
  const handleScanError = (error: string) => {
    closeModal('scan');
    toast({
      variant: "destructive",
      title: "Erro ao Escanear",
      description: "Não foi possível iniciar a câmera. Verifique as permissões e tente novamente.",
    });
  }

  const handleImport = async (parsedAssets: Omit<Asset, 'id'>[]) => {
    closeModal('import'); // Fecha o modal de importação
    const { assetsToUpdate, newAssets } = processImport(parsedAssets);

    if (assetsToUpdate.length === 0 && newAssets.length === 0) {
      toast({
        title: "Nenhum Item Encontrado",
        description: "Nenhum item novo ou para atualizar foi encontrado no arquivo.",
      });
      return;
    }
    
    if (assetsToUpdate.length === 0 && newAssets.length > 0) {
      try {
        await bulkAddOrUpdateAssets(newAssets);
        toast({
          title: "Importação Concluída",
          description: `${newAssets.length} novos itens importados com sucesso.`,
        });
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Erro na Importação",
          description: error.message,
        });
      }
    } else {
      setImportConfirmation({ assetsToUpdate, newAssets });
      openModal('updateConfirmation');
    }
  };

  const confirmImport = async () => {
    if (importConfirmation) {
      const { assetsToUpdate, newAssets } = importConfirmation;
      const updatedCount = assetsToUpdate.length;
      const newCount = newAssets.length;
      
      try {
        await bulkAddOrUpdateAssets([...assetsToUpdate, ...newAssets]);
        
        let description = '';
        if (newCount > 0) description += `${newCount} novos itens importados. `;
        if (updatedCount > 0) description += `${updatedCount} itens existentes atualizados.`;

        toast({
          title: "Importação Concluída",
          description: description.trim(),
        });
      } catch (error: any) {
         toast({
          variant: "destructive",
          title: "Erro na Importação",
          description: error.message,
        });
      } finally {
        setImportConfirmation(null);
      }
    }
  };

  const handlePhotoUpdate = async (assetId: string, fotoUrl: string, fotoOriginalUrl?: string): Promise<boolean> => {
    await addOrUpdateAsset({ id: assetId, fotoUrl, fotoOriginalUrl, hasPhoto: true });
    toast({
        title: "Foto Atualizada",
        description: "A nova foto foi salva com sucesso para o item.",
    });
    return true;
  };

  const handleAssetUpdate = async (assetId: string, updates: Partial<Asset>) => {
      const assetToUpdate = assets.find(a => a.id === assetId);
      if(assetToUpdate) {
          const updatedAsset = { ...assetToUpdate, ...updates }; 
          await addOrUpdateAsset(updatedAsset);
      } else { 
        const newAsset: Asset = {
            id: assetId, 
            patrimonio: updates.patrimonio || searchTerm, 
            descricao: updates.descricao || '',
            localizacao: updates.localizacao || '',
            organograma: updates.organograma || '',
            condicao: 'Bom',
            situacao: 'Em uso',
            isVerified: true,
            isTemporary: false,
            ...updates,
        };
        await addOrUpdateAsset(newAsset);
        toast({
            title: "Patrimônio Cadastrado",
            description: `O item ${newAsset.patrimonio} foi criado com sucesso.`
        });
      }
  };
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(term);
    }, 300);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setFilteredAssets([]);
    setHasSearched(false);
    setIsSearching(false);
    if(searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
    }
  };

  const handleOpenDetails = (asset: Asset) => {
    setAssetForDetails(asset);
    setIsCreatingNewFromSearch(false);
    openModal('assetDetails');
  };

  const handleRegisterNew = async () => {
    const newAsset: Asset = {
      id: `new-${Date.now()}`,
      patrimonio: searchTerm,
      descricao: "",
      localizacao: "",
      organograma: "",
      condicao: "Bom",
      situacao: "Em uso",
      isTemporary: true,
    };
    const newId = await addOrUpdateAsset(newAsset);
    setAssetForDetails({...newAsset, id: newId! });
    setIsCreatingNewFromSearch(true);
    openModal('assetDetails');
  };

  const handleGenerateLabel = (asset: Asset) => {
    setAssetForLabel(asset);
    openModal('label');
  };
  
  const handleConfirmReset = async () => {
    await resetAllAssets();
    toast({
        title: "Dados Limpos",
        description: "Todos os dados de patrimônio foram removidos.",
        variant: "destructive",
    });
  };

  const stats = React.useMemo(() => {
    const totalAssets = assets.filter(a => !a.isTemporary);
    const verifiedAssets = assets.filter(a => a.isVerified && !a.isTemporary);
    const unverifiedAssets = assets.filter(a => !a.isVerified && !a.isTemporary);
    const assetsWithDivergence = assets.filter(a =>
      a.isVerified && !a.isTemporary && (
        a.observacaoDescricao ||
        a.observacaoCondicao ||
        a.observacaoLocalizacao ||
        a.observacaoOrganograma
      )
    );
    const assetsWithoutTag = assets.filter(a => a.isVerified && !a.isTemporary && a.plaquetaVerificada === 'Não');

    return [
      { title: "Total de Bens", value: totalAssets.length, icon: BarChart, data: totalAssets, flow: "default", noAction: true },
      { title: "Bens Verificados", value: verifiedAssets.length, icon: ClipboardCheck, color: "text-green-500", data: verifiedAssets, flow: "default" },
      { title: "Bens a Verificar", value: unverifiedAssets.length, icon: ClipboardList, color: "text-blue-500", data: unverifiedAssets, flow: "verification" },
      { title: "Bens com Divergência", value: assetsWithDivergence.length, icon: AlertTriangle, color: "text-yellow-500", data: assetsWithDivergence, flow: "default" },
      { title: "Bens sem Plaqueta", value: assetsWithoutTag.length, icon: BadgeX, color: "text-red-500", data: assetsWithoutTag, flow: "verification" },
    ];
  }, [assets]);
  
  const openFilteredAssetsDialog = (title: string, data: Asset[], flow: 'default' | 'verification') => {
    setFilteredAssetsForDialog({
        isOpen: true,
        title: title,
        assets: data,
        flow: flow,
    });
     openModal('filteredAssets');
  };

  const handleFilteredAssetsOpenChange = React.useCallback((isOpen: boolean) => {
    if (!isOpen) {
      closeModal('filteredAssets');
      setFilteredAssetsForDialog(prev => ({...prev, isOpen: false}));
    }
  }, [setFilteredAssetsForDialog, closeModal]);

  if (isAssetsLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4">Carregando dados, por favor aguarde...</p>
      </div>
    );
  }

  return (
    <>
      {showWelcome && user && <WelcomeScreen userName={user.name} />}
      <div className="flex flex-col min-h-screen">
        <MainHeader
          onImportClick={() => openModal('import')}
          onScanClick={() => openModal('scan')}
          onReportClick={() => openModal('report')}
          onResetClick={() => openModal('resetConfirmation')}
          onLogoutClick={logout}
          userName={user?.name}
        />
        <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {stats.map((stat, index) => (
              <Card 
                key={index} 
                className={!stat.noAction ? "cursor-pointer hover:shadow-lg transition-shadow" : ""}
                onClick={!stat.noAction ? () => openFilteredAssetsDialog(stat.title, stat.data, stat.flow) : undefined}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-full bg-primary/10 ${stat.color}`}>
                     <stat.icon className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <Card className="shadow-lg">
             <CardHeader>
                <CardTitle className="text-lg">Pesquisar Patrimônios</CardTitle>
                <div className="relative mt-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Pesquisar por patrimônio, descrição, localização ou situação..."
                    className="pl-10 pr-10 w-full"
                    value={searchTerm}
                    onChange={handleSearchChange}
                  />
                  {isSearching ? (
                     <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
                  ) : searchTerm && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleClearSearch}
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                      aria-label="Limpar pesquisa"
                    >
                      <X className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  )}
                </div>
            </CardHeader>
            <CardContent className="p-0">
              <AssetTable 
                assets={filteredAssets} 
                onSelectAsset={handleOpenDetails}
                hasSearched={hasSearched}
                isSearching={isSearching}
                searchTerm={searchTerm}
                onRegisterNew={() => handleRegisterNew()}
              />
            </CardContent>
          </Card>
        </main>
      </div>

      {isModalOpen('import') && <ImportDialog onImport={handleImport} />}
      
      {isModalOpen('scan') && (
        <ScanDialog
          modalKey="scan"
          onScanSuccess={handleScanSuccess}
          onScanError={handleScanError}
        />
      )}
      
      {assetForDetails && isModalOpen('assetDetails') && (
        <AssetDetailSheet
            asset={assetForDetails}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    setAssetForDetails(null);
                    closeModal('assetDetails');
                }
            }}
            onPhotoUpdate={handlePhotoUpdate}
            onUpdateAsset={handleAssetUpdate}
            onGenerateLabel={handleGenerateLabel}
            isCreating={isCreatingNewFromSearch}
        />
      )}

      {isModalOpen('updateConfirmation') && (
          <UpdateConfirmationDialog
            onConfirm={confirmImport}
            assetsToUpdate={importConfirmation?.assetsToUpdate || []}
            newAssetCount={importConfirmation?.newAssets.length || 0}
          />
      )}
       {assetForLabel && isModalOpen('label') && (
          <LabelDialog
            asset={assetForLabel}
            onOpenChange={(isOpen) => {
              if (!isOpen) {
                setAssetForLabel(null);
                closeModal('label');
              }
            }}
          />
       )}
      
      {filteredAssetsForDialog.isOpen && isModalOpen('filteredAssets') && (
        <FilteredAssetsDialog
            key={filteredAssetsForDialog.title} // Re-mount when title changes
            onOpenChange={handleFilteredAssetsOpenChange}
            {...filteredAssetsForDialog}
            onAssetDelete={(assetId) => {
              deleteAsset(assetId);
              setFilteredAssetsForDialog(prev => {
                if (!prev) return prev;
                return {
                  ...prev,
                  assets: prev.assets.filter(a => a.id !== assetId)
                }
              })
            }}
            onAssetUpdate={(assetId, updates) => {
                handleAssetUpdate(assetId, updates);
                setFilteredAssetsForDialog(prev => {
                    if (!prev) return prev;
                    const updatedAssets = prev.assets.map(a => a.id === assetId ? {...a, ...updates, isVerified: true} : a);
                    return { ...prev, assets: updatedAssets };
                });
            }}
            onPhotoUpdate={handlePhotoUpdate}
            onGenerateLabel={handleGenerateLabel}
        />
      )}
      {isModalOpen('report') && <ReportDialog allAssets={assets} />}
      {isModalOpen('resetConfirmation') && <ResetConfirmationDialog onConfirm={handleConfirmReset} />}
    </>
  );
}

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
      <HomePageContent />
  )
}

    