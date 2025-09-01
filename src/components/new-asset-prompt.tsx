
"use client";

import { Button } from "./ui/button";
import { TableCell, TableRow } from "./ui/table";
import { PlusCircle } from "lucide-react";

interface NewAssetPromptProps {
    isMobile: boolean;
    searchTerm: string;
    onRegisterNew: () => void;
}

export function NewAssetPrompt({ isMobile, searchTerm, onRegisterNew }: NewAssetPromptProps) {
    
    const message = `Nenhum patrimônio encontrado para "${searchTerm}".`;

    const content = (
        <div className="flex flex-col items-center justify-center gap-4 text-center">
            <p>{message}</p>
            <Button onClick={onRegisterNew}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Cadastrar Novo Patrimônio
            </Button>
        </div>
    );

    if (isMobile) {
        return <div className="p-6">{content}</div>;
    }

    return (
        <TableRow>
            <TableCell colSpan={6} className="h-32 text-center">
                {content}
            </TableCell>
        </TableRow>
    );
}
