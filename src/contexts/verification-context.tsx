
"use client";

import * as React from "react";
import type { Asset } from "@/types";
import { useAssetsContext } from "./assets-context";

type VerificationStep = "staging" | "location_form" | "asset_list";

interface VerificationDialogState {
  isOpen: boolean;
  title: string;
  assets: Asset[];
  flow: 'default' | 'verification';
}

type VerificationContextType = {
  // State for the dialog itself
  filteredAssetsForDialog: VerificationDialogState;
  setFilteredAssetsForDialog: React.Dispatch<React.SetStateAction<VerificationDialogState>>;
  
  // State for the internal flow of the verification dialog
  verificationContext: { organograma: string; localizacao: string } | null;
  setVerificationContext: React.Dispatch<React.SetStateAction<{ organograma: string; localizacao: string } | null>>;
};

const VerificationContext = React.createContext<VerificationContextType | null>(null);

export function VerificationProvider({ children }: { children: React.ReactNode }) {
  const { assets } = useAssetsContext();

  const [filteredAssetsForDialog, setFilteredAssetsForDialog] = React.useState<VerificationDialogState>({
    isOpen: false,
    title: '',
    assets: [],
    flow: 'default',
  });

  const [verificationContext, setVerificationContext] = React.useState<{ organograma: string; localizacao: string } | null>(null);

  const value = {
    filteredAssetsForDialog,
    setFilteredAssetsForDialog,
    verificationContext,
    setVerificationContext,
  };

  return (
    <VerificationContext.Provider value={value}>
      {children}
    </VerificationContext.Provider>
  );
}

export function useVerificationContext() {
  const context = React.useContext(VerificationContext);
  if (context === null) {
    throw new Error("useVerificationContext must be used within a VerificationProvider");
  }
  return context;
}

    