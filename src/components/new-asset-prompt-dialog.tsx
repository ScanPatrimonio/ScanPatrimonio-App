"use client";

import { Button } from "./ui/button";
import { PlusCircle } from "lucide-react";

interface NewAssetPromptDialogProps {
    isMobile: boolean;
    searchTerm: string;
    onRegisterNew: () => void;
}

export function NewAssetPromptDialog({ isMobile, searchTerm, onRegisterNew }: NewAssetPromptDialogProps) {
    
    const message = `Nenhum patrimônio encontrado para "${searchTerm}".`;

    const content = (
        <div className="flex flex-col items-center justify-center gap-4 text-center p-6">
            <p>{message}</p>
            <Button onClick={onRegisterNew}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Cadastrar Novo Patrimônio
            </Button>
        </div>
    );

    return content;
}
