
"use client";

import * as React from "react";
import type { Asset } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmationDialog } from "./delete-confirmation-dialog";
import { StagingScreen } from "./verification/staging-screen";
import { LocationFormScreen } from "./verification/location-form-screen";
import { AssetListScreen } from "./verification/asset-list-screen";
import { ScanDialog } from "./scan-dialog";
import { DivergenceConfirmationDialog, type DivergenceInfo } from "./verification/divergence-confirmation-dialog";
import { AssetDetailSheet } from "./asset-detail-sheet";
import { useAssetsContext } from "@/contexts/assets-context";
import { useVerificationContext } from "@/contexts/verification-context";
import { useModalContext } from "@/contexts/modal-context";

export type VerificationFlow = "default" | "verification";
type VerificationStep = "staging" | "location_form" | "asset_list";

export interface FilteredAssetsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  assets: Asset[];
  flow: VerificationFlow;
  onAssetDelete: (assetId: string) => void;
  onAssetUpdate: (assetId: string, updates: Partial<Asset>) => void;
  onPhotoUpdate: (assetId: string, photoUrl: string, originalPhotoUrl?: string) => Promise<boolean>;
  onGenerateLabel: (asset: Asset) => void;
}

export function FilteredAssetsDialog({ 
  onOpenChange, 
  title, 
  assets, 
  flow,
  onAssetDelete, 
  onAssetUpdate,
  onPhotoUpdate,
  onGenerateLabel,
}: FilteredAssetsDialogProps) {
  const { toast } = useToast();
  const { addOrUpdateAsset, assets: allAssets } = useAssetsContext();
  const { verificationContext, setVerificationContext } = useVerificationContext();
  const { openModal, closeModal, isModalOpen } = useModalContext();

  const [assetForDetails, setAssetForDetails] = React.useState<Asset | null>(null);
  const [assetToDelete, setAssetToDelete] = React.useState<Asset | null>(null);
  const [divergenceInfo, setDivergenceInfo] = React.useState<DivergenceInfo | null>(null);

  const [isCreatingNew, setIsCreatingNew] = React.useState(false);
  const [isCreatingUntagged, setIsCreatingUntagged] = React.useState(false);

  const [step, setStep] = React.useState<VerificationStep>(flow === 'verification' ? 'staging' : 'asset_list');
  const [internalSearchTerm, setInternalSearchTerm] = React.useState("");

  const isOpen = isModalOpen('filteredAssets');

  React.useEffect(() => {
    if (isOpen) {
      setStep(flow === 'verification' ? 'staging' : 'asset_list');
      setInternalSearchTerm("");
    } else {
      setAssetForDetails(null);
      setAssetToDelete(null);
      setDivergenceInfo(null);
    }
  }, [isOpen, flow]);

  const confirmDelete = () => {
    if (assetToDelete) {
      onAssetDelete(assetToDelete.id);
      toast({
        title: "Patrimônio Excluído",
        description: `O item "${assetToDelete.descricao}" foi removido.`
      });
      setAssetToDelete(null);
    }
  };

  const handleOpenDetails = (asset: Asset) => {
    setAssetForDetails(asset);
    setIsCreatingNew(false);
    setIsCreatingUntagged(false);
    openModal('assetDetails');
  };
  
  const handleRegisterUntagged = async () => {
    const existingPatrimonios = new Set(allAssets.map(a => a.patrimonio));
    let newPatrimonio = "";
    
    do {
      const randomDigits = Math.floor(1000000 + Math.random() * 9000000).toString();
      newPatrimonio = `9${randomDigits}`;
    } while (existingPatrimonios.has(newPatrimonio));

    const untaggedAsset: Asset = {
      id: `untagged-${Date.now()}`,
      patrimonio: newPatrimonio,
      descricao: "",
      localizacao: verificationContext?.localizacao || "",
      organograma: verificationContext?.organograma || "",
      condicao: "Bom",
      situacao: "Em uso",
      plaquetaVerificada: "Não",
      isTemporary: true,
    };
    const newId = await addOrUpdateAsset(untaggedAsset);
    setAssetForDetails({...untaggedAsset, id: newId!});
    setIsCreatingNew(false);
    setIsCreatingUntagged(true);
    openModal('assetDetails');
  };

  const handleRegisterNew = async (patrimonio: string) => {
    const newAsset: Asset = {
      id: `new-${Date.now()}`,
      patrimonio: patrimonio,
      descricao: "",
      localizacao: verificationContext?.localizacao || "",
      organograma: verificationContext?.organograma || "",
      condicao: "Bom",
      situacao: "Em uso",
      plaquetaVerificada: 'Sim',
      isTemporary: true,
    };
    const newId = await addOrUpdateAsset(newAsset);
    setAssetForDetails({...newAsset, id: newId!});
    setIsCreatingNew(true);
    setIsCreatingUntagged(false);
    openModal('assetDetails');
  };

  const handleAssetSelection = (asset: Asset) => {
    if (verificationContext) {
      const orgDivergence = verificationContext.organograma && asset.organograma !== verificationContext.organograma;
      const locDivergence = verificationContext.localizacao && asset.localizacao !== verificationContext.localizacao;

      if (orgDivergence || locDivergence) {
        setDivergenceInfo({
          asset: asset,
          newOrganograma: orgDivergence ? verificationContext.organograma : undefined,
          newLocalizacao: locDivergence ? verificationContext.localizacao : undefined,
        });
        openModal('divergenceConfirmation');
        return; 
      }
    }
    handleOpenDetails(asset);
  };

  const handleDivergenceConfirmation = (confirmed: boolean) => {
    if (!divergenceInfo) return;

    let assetToOpen = divergenceInfo.asset;

    if (confirmed) {
      assetToOpen = {
        ...assetToOpen,
        observacaoOrganograma: divergenceInfo.newOrganograma || assetToOpen.observacaoOrganograma,
        observacaoLocalizacao: divergenceInfo.newLocalizacao || assetToOpen.observacaoLocalizacao,
      };
    }
    
    handleOpenDetails(assetToOpen);
    setDivergenceInfo(null);
  };
  
  const filteredAssets = React.useMemo(() => {
    if (!internalSearchTerm) return assets;

    const lowerCaseSearchTerm = internalSearchTerm.toLowerCase();
    const normalizedPatrimonio = (patrimonio: string) => (patrimonio || "").replace(/^0+/, '');
    const normalizedSearchTerm = normalizedPatrimonio(lowerCaseSearchTerm);

    return assets.filter(asset =>
      (asset.patrimonio && normalizedPatrimonio((asset.patrimonio || "").toLowerCase()).includes(normalizedSearchTerm)) ||
      ((asset.descricao || "").toLowerCase().includes(lowerCaseSearchTerm)) ||
      ((asset.organograma || "").toLowerCase().includes(lowerCaseSearchTerm)) ||
      ((asset.localizacao || "").toLowerCase().includes(lowerCaseSearchTerm))
    );
  }, [internalSearchTerm, assets]);

  const renderContent = () => {
    switch (step) {
      case "staging":
        return (
          <StagingScreen
            onSetLocation={() => setStep("location_form")}
            onIndividualVerification={() => {
              setVerificationContext(null);
              setStep("asset_list");
            }}
            onClose={() => onOpenChange?.(false)}
          />
        );
      case "location_form":
        return (
          <LocationFormScreen
            onConfirm={(location) => {
              setVerificationContext(location);
              setStep("asset_list");
            }}
            onBack={() => setStep("staging")}
          />
        );
      case "asset_list":
      default:
        return (
          <AssetListScreen
            title={title}
            assets={filteredAssets}
            totalAssetsCount={assets.length}
            onAssetClick={handleAssetSelection}
            onAssetDelete={(asset) => { setAssetToDelete(asset); openModal('deleteConfirmation'); }}
            onRegisterUntagged={handleRegisterUntagged}
            onRegisterNew={() => handleRegisterNew(internalSearchTerm)}
            onChangeLocation={() => setStep("location_form")}
            onScanRequest={() => openModal('scanForFilter')}
            searchTerm={internalSearchTerm}
            setSearchTerm={setInternalSearchTerm}
            onClose={() => onOpenChange(false)}
          />
        );
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        {renderContent()}
      </Dialog>
      
      {assetForDetails && isModalOpen('assetDetails') && (
        <AssetDetailSheet
          asset={assetForDetails}
          onOpenChange={(open) => {
            if (!open) {
              setAssetForDetails(null);
              closeModal('assetDetails');
            }
          }}
          onPhotoUpdate={onPhotoUpdate}
          onUpdateAsset={(assetId, updates) => {
            onAssetUpdate(assetId, updates);
            closeModal('assetDetails');
            setAssetForDetails(null);
          }}
          onGenerateLabel={onGenerateLabel}
          isCreating={isCreatingNew || isCreatingUntagged}
        />
      )}

      {isModalOpen('scanForFilter') && (
        <ScanDialog
          modalKey="scanForFilter"
          onScanSuccess={(decodedText) => {
              setInternalSearchTerm(decodedText);
          }}
          onScanError={(errorMessage) => {
              toast({
                  variant: "destructive",
                  title: "Erro no Scanner",
                  description: errorMessage,
              });
          }}
        />
      )}


      <DivergenceConfirmationDialog
        onConfirm={handleDivergenceConfirmation}
        divergenceInfo={divergenceInfo}
      />

      {assetToDelete && (
        <DeleteConfirmationDialog
            onConfirm={confirmDelete}
            assetDescription={assetToDelete.descricao || ""}
            assetPatrimonio={assetToDelete.patrimonio}
        />
      )}
    </>
  );
}
