
"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { read, utils } from "xlsx";
import { UploadCloud } from "lucide-react";
import type { Asset } from "@/types";
import { useModalContext } from "@/contexts/modal-context";
import { ModalHeader } from "./modal-header";

interface ImportDialogProps {
  onImport: (assets: Omit<Asset, 'id'>[]) => void;
}

export function ImportDialog({ onImport }: ImportDialogProps) {
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen('import');

  const [file, setFile] = React.useState<File | null>(null);
  const [isParsing, setIsParsing] = React.useState(false);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const parseFile = () => {
    if (!file) return;
    setIsParsing(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        let assets: Omit<Asset, 'id'>[] = [];

        if (file.name.endsWith(".xlsx")) {
          const workbook = read(data, { type: "binary" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const json = utils.sheet_to_json<any>(worksheet);

          assets = json.map((row) => ({
            patrimonio: String(row["Patrimônio"] || row.patrimonio || ""),
            descricao: String(row["Descrição"] || row.descricao || ""),
            localizacao: String(row["Localização"] || row.localizacao || ""),
            organograma: String(row["Organograma"] || row.organograma || ""),
            condicao: String(row["Condição"] || row.condicao || ""),
            situacao: String(row["Situação"] || row.situacao || ""),
            observacaoDescricao: String(row["Obs. Descrição"] || row.observacaoDescricao || ""),
            observacaoLocalizacao: String(row["Obs. Localização"] || row.observacaoLocalizacao || ""),
            observacaoOrganograma: String(row["Obs. Organograma"] || row.observacaoOrganograma || ""),
            observacaoCondicao: String(row["Obs. Condição"] || row.observacaoCondicao || ""),
            plaquetaVerificada: row["Plaqueta Verificada"] === 'Sim' ? 'Sim' : row["Plaqueta Verificada"] === 'Não' ? 'Não' : undefined,
          }));
        } else if (file.name.endsWith(".txt") || file.name.endsWith(".csv")) {
          const text = data as string;
          const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
          const headers = lines[0].split(/[,;]/).map(h => h.trim().toLowerCase().replace(/"/g, ''));
          
          const getColumn = (row: any, ...keys: string[]) => {
              for (const key of keys) {
                  if (row[key] !== undefined) return row[key];
              }
              return "";
          };

          assets = lines.slice(1).map((line) => {
            const values = line.split(/[,;]/).map(v => v.replace(/"/g, '').trim());
            const row: any = headers.reduce((obj, header, i) => {
              obj[header] = values[i] || "";
              return obj;
            }, {} as Record<string, string>);

            return {
              patrimonio: String(getColumn(row, "patrimônio", "patrimonio")),
              descricao: String(getColumn(row, "descrição", "descricao")),
              localizacao: String(getColumn(row, "localização", "localizacao")),
              organograma: String(getColumn(row, "organograma")),
              condicao: String(getColumn(row, "condição", "condicao")),
              situacao: String(getColumn(row, "situação", "situacao")),
              observacaoDescricao: String(getColumn(row, "obs. descrição", "observacaodescricao")),
              observacaoLocalizacao: String(getColumn(row, "obs. localização", "observacaolocalizacao")),
              observacaoOrganograma: String(getColumn(row, "obs. organograma", "observacaoorganograma")),
              observacaoCondicao: String(getColumn(row, "obs. condição", "observacaocondicao")),
              plaquetaVerificada: getColumn(row, "plaqueta verificada") === 'Sim' ? 'Sim' : getColumn(row, "plaqueta verificada") === 'Não' ? 'Não' : undefined,
            };
          });
        } else {
            throw new Error("Formato de arquivo não suportado.");
        }

        onImport(assets);
        setFile(null);
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Erro na Importação",
          description: error instanceof Error ? error.message : "Não foi possível processar o arquivo.",
        });
      } finally {
        setIsParsing(false);
      }
    };
    
    if (file.name.endsWith(".xlsx")) {
        reader.readAsBinaryString(file);
    } else {
        reader.readAsText(file);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal('import')}>
      <DialogContent>
        <DialogHeader>
          <ModalHeader />
          <DialogTitle>Importar Dados</DialogTitle>
          <DialogDescription>
            Selecione ou arraste um arquivo .xlsx, .csv ou .txt para importar os dados do patrimônio.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div
            className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => document.getElementById("file-upload")?.click()}
          >
            <UploadCloud className="w-12 h-12 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              {file ? file.name : "Arraste e solte o arquivo aqui, ou clique para selecionar."}
            </p>
            <input id="file-upload" type="file" className="hidden" accept=".xlsx,.txt,.csv" onChange={handleFileChange} />
          </div>
          <Button className="w-full" onClick={parseFile} disabled={!file || isParsing}>
            {isParsing ? "Processando..." : "Importar Arquivo"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
