
"use client";

import * as React from "react";
import type { Asset } from "@/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  exportToPDF,
  exportToXLSX,
  exportToCSV,
  exportToTXT,
  exportToDOCX,
} from "@/lib/export-helpers";
import { FileText, FileSpreadsheet, FileJson, FileDigit, FileCode, X } from "lucide-react";
import { useAssetsContext } from "@/contexts/assets-context";
import { useModalContext } from "@/contexts/modal-context";
import { ModalHeader } from "./modal-header";

interface ReportDialogProps {
  allAssets: Asset[];
}

type StatusFilterType = "all" | "verified" | "unverified" | "divergence" | "noTag";

const statusLabels: Record<StatusFilterType, string> = {
  all: "Todos",
  verified: "Verificados",
  unverified: "A Verificar",
  divergence: "Com Divergência",
  noTag: "Sem Plaqueta",
};

export function ReportDialog({ allAssets }: ReportDialogProps) {
  const { isModalOpen, closeModal } = useModalContext();
  const isOpen = isModalOpen('report');

  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = React.useState<StatusFilterType>("all");
  const [locationFilter, setLocationFilter] = React.useState<string>("all");
  const [orgFilter, setOrgFilter] = React.useState<string>("all");
  const [conditionFilter, setConditionFilter] = React.useState<string>("all");
  const [situationFilter, setSituationFilter] = React.useState<string>("all");

  const uniqueValues = React.useMemo(() => {
    const locations = new Set<string>();
    const orgs = new Set<string>();
    const conditions = new Set<string>();
    const situations = new Set<string>();

    allAssets.forEach(asset => {
      if (asset.localizacao) locations.add(asset.localizacao);
      if (asset.organograma) orgs.add(asset.organograma);
      if (asset.condicao) conditions.add(asset.condicao);
      if (asset.situacao) situations.add(asset.situacao);
    });

    return {
      locations: Array.from(locations).sort(),
      orgs: Array.from(orgs).sort(),
      conditions: Array.from(conditions).sort(),
      situations: Array.from(situations).sort(),
    };
  }, [allAssets]);

  const filteredAssets = React.useMemo(() => {
    let assets = allAssets;

    switch (statusFilter) {
      case "verified": assets = assets.filter(a => a.isVerified); break;
      case "unverified": assets = assets.filter(a => !a.isVerified); break;
      case "divergence": assets = assets.filter(a => a.isVerified && (a.observacaoDescricao || a.observacaoCondicao || a.observacaoLocalizacao || a.observacaoOrganograma)); break;
      case "noTag": assets = assets.filter(a => a.isVerified && a.plaquetaVerificada === 'Não'); break;
    }

    if (locationFilter !== "all") assets = assets.filter(a => a.localizacao === locationFilter);
    if (orgFilter !== "all") assets = assets.filter(a => a.organograma === orgFilter);
    if (conditionFilter !== "all") assets = assets.filter(a => a.condicao === conditionFilter);
    if (situationFilter !== "all") assets = assets.filter(a => a.situacao === situationFilter);

    return assets;
  }, [statusFilter, locationFilter, orgFilter, conditionFilter, situationFilter, allAssets]);

  const filtersCount = [statusFilter, locationFilter, orgFilter, conditionFilter, situationFilter].filter(f => f !== 'all').length;
  
  const handleExport = (exportType: "pdf" | "xlsx" | "csv" | "txt" | "docx") => {
    const exportFunc = {
        pdf: exportToPDF,
        xlsx: exportToXLSX,
        csv: exportToCSV,
        txt: exportToTXT,
        docx: exportToDOCX,
    };
    exportFunc[exportType](filteredAssets);
    toast({ 
        title: "Relatório Gerado com Sucesso!", 
        description: `Seu arquivo ${exportType.toUpperCase()} está sendo preparado para download.` 
    });
  };

  const exportButtons = [
    { type: 'pdf', icon: FileDigit, label: 'PDF' },
    { type: 'xlsx', icon: FileSpreadsheet, label: 'XLSX' },
    { type: 'docx', icon: FileCode, label: 'DOCX' },
    { type: 'csv', icon: FileJson, label: 'CSV' },
    { type: 'txt', icon: FileText, label: 'TXT' },
  ] as const;


  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal('report')}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <ModalHeader />
          <DialogTitle>Gerar Relatório de Patrimônio</DialogTitle>
          <DialogDescription>
            Use os filtros para refinar sua seleção. Serão exportados {filteredAssets.length} de {allAssets.length} itens.
          </DialogDescription>
        </DialogHeader>

        <Accordion type="single" defaultValue="filters" className="w-full">
            <AccordionItem value="filters">
                <AccordionTrigger className="text-base font-semibold hover:no-underline">
                    <div className="flex items-center gap-2">
                        Filtros
                        {filtersCount > 0 && <Badge variant="secondary">{filtersCount}</Badge>}
                    </div>
                </AccordionTrigger>
                <AccordionContent className="pt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="status-filter">Status</Label>
                            <Select value={statusFilter} onValueChange={(value: StatusFilterType) => setStatusFilter(value)}>
                            <SelectTrigger id="status-filter"><SelectValue placeholder="Filtrar por status..." /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos os Status</SelectItem>
                                <SelectItem value="verified">Bens Verificados</SelectItem>
                                <SelectItem value="unverified">Bens a Verificar</SelectItem>
                                <SelectItem value="divergence">Bens com Divergência</SelectItem>
                                <SelectItem value="noTag">Bens sem Plaqueta</SelectItem>
                            </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="situation-filter">Situação</Label>
                            <Select value={situationFilter} onValueChange={setSituationFilter}>
                            <SelectTrigger id="situation-filter"><SelectValue placeholder="Filtrar por situação..." /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas as Situações</SelectItem>
                                {uniqueValues.situations.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                            </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="location-filter">Localização</Label>
                            <Select value={locationFilter} onValueChange={setLocationFilter}>
                            <SelectTrigger id="location-filter"><SelectValue placeholder="Filtrar por localização..." /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas as Localizações</SelectItem>
                                {uniqueValues.locations.map(loc => <SelectItem key={loc} value={loc}>{loc}</SelectItem>)}
                            </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="org-filter">Organograma</Label>
                            <Select value={orgFilter} onValueChange={setOrgFilter}>
                            <SelectTrigger id="org-filter"><SelectValue placeholder="Filtrar por organograma..." /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos os Organogramas</SelectItem>
                                {uniqueValues.orgs.map(org => <SelectItem key={org} value={org}>{org}</SelectItem>)}
                            </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="condition-filter">Condição</Label>
                            <Select value={conditionFilter} onValueChange={setConditionFilter}>
                            <SelectTrigger id="condition-filter"><SelectValue placeholder="Filtrar por condição..." /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas as Condições</SelectItem>
                                {uniqueValues.conditions.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                            </SelectContent>
                            </Select>
                        </div>
                    </div>
                    {filtersCount > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2 items-center text-sm">
                            <span className="font-medium">Filtros Ativos:</span>
                            {statusFilter !== "all" && <Badge variant="outline" className="cursor-pointer" onClick={() => setStatusFilter("all")}>Status: {statusLabels[statusFilter]} <X className="inline w-3 h-3 ml-1" /></Badge>}
                            {situationFilter !== "all" && <Badge variant="outline" className="cursor-pointer" onClick={() => setSituationFilter("all")}>Situação: {situationFilter} <X className="inline w-3 h-3 ml-1" /></Badge>}
                            {locationFilter !== "all" && <Badge variant="outline" className="cursor-pointer" onClick={() => setLocationFilter("all")}>Local: {locationFilter} <X className="inline w-3 h-3 ml-1" /></Badge>}
                            {orgFilter !== "all" && <Badge variant="outline" className="cursor-pointer" onClick={() => setOrgFilter("all")}>Organograma: {orgFilter} <X className="inline w-3 h-3 ml-1" /></Badge>}
                            {conditionFilter !== "all" && <Badge variant="outline" className="cursor-pointer" onClick={() => setConditionFilter("all")}>Condição: {conditionFilter} <X className="inline w-3 h-3 ml-1" /></Badge>}
                        </div>
                    )}
                </AccordionContent>
            </AccordionItem>
        </Accordion>

        <div className="mt-4 flex flex-wrap justify-center gap-3">
            {exportButtons.map(({ type, icon: Icon, label }) => (
                <Button
                key={type}
                variant={type === 'xlsx' ? 'default' : 'outline'}
                size="lg"
                onClick={() => handleExport(type)}
                title={`Exportar como ${label}`}
                disabled={filteredAssets.length === 0}
                >
                <Icon className="mr-2 h-5 w-5" /> {label}
                </Button>
            ))}
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => closeModal('report')}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
