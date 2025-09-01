
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, X } from 'lucide-react';
import { Logo } from './icons';
import { cn } from '@/lib/utils';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed',
    platform: string
  }>;
  prompt(): Promise<void>;
}

export function InstallPwaDialog() {
  const [isVisible, setIsVisible] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      
      const isPWAInstalled = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
      if (isPWAInstalled) {
        return;
      }
      
      setInstallPromptEvent(event as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);
  
  useEffect(() => {
    const handleAppInstalled = () => {
        setIsVisible(false);
        setInstallPromptEvent(null);
    };
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => window.removeEventListener('appinstalled', handleAppInstalled);
  }, []);


  const handleInstallClick = async () => {
    if (!installPromptEvent) return;

    installPromptEvent.prompt();
    const { outcome } = await installPromptEvent.userChoice;
    if (outcome === 'accepted') {
      console.log('User accepted the PWA install prompt');
      setIsVisible(false);
    } else {
      console.log('User dismissed the PWA install prompt');
    }
    setInstallPromptEvent(null);
  };

  const handleCloseBanner = () => {
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className={cn(
        "fixed bottom-0 left-0 right-0 z-[200] w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80",
        "shadow-[0_-4px_20px_rgba(0,0,0,0.1)] transition-transform duration-500 ease-out animate-in slide-in-from-bottom-full"
    )}>
        <div className="container mx-auto flex items-center justify-between p-3 gap-3">
            <button 
                onClick={handleCloseBanner} 
                aria-label="Fechar banner de instalação"
                className="absolute top-1 right-1 text-muted-foreground hover:text-foreground"
            >
                <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
                <Logo className="h-10 w-10 text-primary hidden sm:block" />
                <div className="text-left">
                    <h3 className="font-bold text-sm sm:text-base text-foreground">Instale o ScanPatrimônio</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground">Acesso rápido e offline na sua tela inicial.</p>
                </div>
            </div>

            <Button onClick={handleInstallClick} size="sm" className="shrink-0">
                <Download className="mr-2 h-4 w-4" />
                Instalar
            </Button>
        </div>
    </div>
  );
}
