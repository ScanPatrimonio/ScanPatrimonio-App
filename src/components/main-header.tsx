
"use client";

import * as React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons";
import {
  Upload,
  Barcode,
  Download,
  Menu,
  Trash2,
  LogOut,
  User,
  Info,
  Smartphone,
} from "lucide-react";
import { AboutDialog } from "./about-dialog";
import { useModalContext } from "@/contexts/modal-context";
import { ThemeToggle } from "./theme-toggle";
import Link from 'next/link';


interface MainHeaderProps {
  onImportClick: () => void;
  onScanClick: () => void;
  onReportClick: () => void;
  onResetClick: () => void;
  onLogoutClick: () => void;
  userName?: string;
}

export function MainHeader({
  onImportClick,
  onScanClick,
  onReportClick,
  onResetClick,
  onLogoutClick,
  userName,
}: MainHeaderProps) {
  const { openModal } = useModalContext();

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-20 items-center">
          <div className="mr-4 flex items-center">
            <Logo className="h-10 w-10 text-primary" />
            <div className="ml-3">
              <span className="text-lg font-bold">ScanPatrimônio</span>
              {userName && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <User className="h-3 w-3" />
                  <span>{userName}</span>
                  <button onClick={onLogoutClick} className="flex items-center gap-1 hover:text-primary hover:underline">
                      <LogOut className="h-3 w-3" />
                      Sair
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">

            {/* Unified Menu for both Mobile and Desktop */}
            <div className="flex items-center">
              <Button onClick={onScanClick} className="md:hidden mr-2">
                  <Barcode className="mr-2 h-4 w-4" />
                  Escanear
              </Button>
              <div className="flex flex-col items-end">
                <ThemeToggle />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="-mt-2">
                      <Menu className="h-5 w-5" />
                      <span className="sr-only">Mais opções</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={onScanClick}>
                      <Barcode className="mr-2 h-4 w-4" />
                      <span>Escanear</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onImportClick}>
                      <Upload className="mr-2 h-4 w-4" />
                      <span>Importar Dados</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={onReportClick}>
                      <Download className="mr-2 h-4 w-4" />
                      <span>Gerar Relatório</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                     <DropdownMenuItem asChild>
                       <Link href="/install">
                         <Smartphone className="mr-2 h-4 w-4" />
                         <span>Instalar App</span>
                       </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openModal('about')}>
                      <Info className="mr-2 h-4 w-4" />
                      <span>Sobre o App</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger>
                        Desenvolvedor
                      </DropdownMenuSubTrigger>
                      <DropdownMenuPortal>
                        <DropdownMenuSubContent>
                          <DropdownMenuItem onClick={onResetClick} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Limpar Dados
                          </DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuPortal>
                    </DropdownMenuSub>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      </header>
      <AboutDialog />
    </>
  );
}
