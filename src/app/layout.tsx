
"use client";

import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import 'cropperjs/dist/cropper.css';
import { AssetsProvider } from '@/contexts/assets-context';
import { VerificationProvider } from '@/contexts/verification-context';
import { AuthProvider } from '@/contexts/auth-context';
import { ModalProvider } from '@/contexts/modal-context';
import React from 'react';
import { ThemeProvider } from '@/contexts/theme-provider';
import { InstallPwaDialog } from '@/components/install-pwa-dialog';


// No metadata export from a client component

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  React.useEffect(() => {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", async () => {
        try {
          const reg = await navigator.serviceWorker.register("/service-worker.js");
          console.log("SW registrado:", reg);

          // opcional: ouvir updates
          reg.addEventListener("updatefound", () => {
            const newSW = reg.installing;
            if (newSW) {
              newSW.addEventListener("statechange", () => {
                if (newSW.state === "installed") {
                  if (navigator.serviceWorker.controller) {
                    // nova versão instalada - opcional: mostre 'atualize a página'
                    console.log("Nova versão disponível");
                  } else {
                    console.log("Conteúdo em cache para uso offline.");
                  }
                }
              });
            }
          });
        } catch (err) {
          console.error("Falha ao registrar SW:", err);
        }
      });
    }
  }, []);

  return (
    <html lang="pt-BR" translate="no" suppressHydrationWarning>
      <head>
       <title>ScanPatrimônio</title>
       <meta name="description" content="Gerenciador de patrimônio com leitura de QR code e exportação de dados." />
       <link rel="manifest" href="/manifest.json" />
       <meta name="theme-color" content="#E8EDFD" />
       <meta name="google" content="notranslate" />
      </head>
      <body className="font-body antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <AssetsProvider>
              <VerificationProvider>
                <ModalProvider>
                  {children}
                  <Toaster />
                  <InstallPwaDialog />
                </ModalProvider>
              </VerificationProvider>
            </AssetsProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
