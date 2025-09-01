
"use client";

import React from 'react';
import { Logo } from './icons';
import { useModalContext } from '@/contexts/modal-context';

export function ModalHeader() {
  const { closeTopModal, openModals } = useModalContext();
  
  const handleClose = () => {
    // Se houver mais de um modal aberto, fecha apenas o do topo.
    // Se for o último, não faz nada (deixa o X do Dialog fechar)
    if (openModals.length > 1) {
      closeTopModal();
    } else {
        // Para o último modal, delega ao botão X do dialog ou outra ação
        // Para consistência, podemos chamar closeTopModal aqui também,
        // mas a ação principal é do botão de fechar do dialog.
    }
  }

  return (
    <div className="absolute left-4 top-4">
      <button
        onClick={closeTopModal}
        title="Voltar"
        className="cursor-pointer transition-transform hover:scale-110"
      >
        <Logo className="h-8 w-8 text-primary" />
        <span className="sr-only">Voltar</span>
      </button>
    </div>
  );
}
