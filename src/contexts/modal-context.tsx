
"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";

type Controller = { id: string; onClose: () => void; zIndex: number };

type Ctx = {
  add: (id: string, onClose: () => void, zIndex: number) => void;
  remove: (id: string) => void;
  closeTop: () => boolean;
  isTop: (id: string) => boolean;
  isModalOpen: (id: string) => boolean;
  openModal: (id: string) => void; // Manter para compatibilidade
  closeModal: (id: string) => void; // Manter para compatibilidade
  size: number;
};

const ModalStackContext = createContext<Ctx | null>(null);

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [stack, setStack] = useState<Controller[]>([]);
  const pushesRef = useRef(0);
  const expectingPopRef = useRef<string | null>(null);

  const add = useCallback((id: string, onClose: () => void, zIndex: number) => {
    setStack((prev) => {
      if (prev.some((m) => m.id === id)) return prev;
      const next = [...prev, { id, onClose, zIndex }].sort((a, b) => a.zIndex - b.zIndex);
      // push histórico para cada modal (1:1)
      if (typeof window !== 'undefined' && typeof history !== 'undefined') {
        history.pushState({ modal: id }, "");
      }
      pushesRef.current += 1;
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setStack((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const closeTop = useCallback(() => {
    const top = stack[stack.length - 1];
    if (!top) return false;
    expectingPopRef.current = top.id;
    // pedimos para navegador voltar — isso disparará popstate
    if (typeof window !== 'undefined' && typeof history !== 'undefined') {
      history.back();
    }
    // chamamos onClose imediatamente para atualizar UI (evita delay)
    top.onClose();
    return true;
  }, [stack]);

  const isTop = useCallback((id: string) => {
    const top = stack[stack.length - 1];
    return !!top && top.id === id;
  }, [stack]);

  const isModalOpen = useCallback((id: string) => {
    return stack.some(m => m.id === id);
  }, [stack]);

  const openModal = useCallback((id: string) => {
    const fakeOnClose = () => remove(id);
    add(id, fakeOnClose, 1000 + stack.length);
  }, [add, remove, stack.length]);

  const closeModal = useCallback((id: string) => {
    setStack(prev => prev.filter(m => m.id !== id));
  }, []);


  useEffect(() => {
    const onPop = () => {
      // decrement contador se a gente mesmo empilhou
      if (pushesRef.current > 0) pushesRef.current -= 1;

      const top = stack[stack.length - 1] || null;

      // se o pop foi causado por closeTop (esperado), limpamos flag
      if (top && expectingPopRef.current === top.id) {
        expectingPopRef.current = null;
        return;
      }

      // pop genuíno do usuário -> fecha topo (se existir)
      if (top) {
        top.onClose();
      } else {
        // se não tiver modal e o usuário voltou de verdade, deixamos navegar
        expectingPopRef.current = null;
      }
    };

    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [stack]);

  const value: Ctx = useMemo(() => ({ add, remove, closeTop, isTop, isModalOpen, openModal, closeModal, size: stack.length }), [add, remove, closeTop, isTop, isModalOpen, openModal, closeModal, stack.length]);
  return <ModalStackContext.Provider value={value}>{children}</ModalStackContext.Provider>;
}

export function useModalContext() {
  const ctx = useContext(ModalStackContext);
  if (!ctx) throw new Error("useModalContext deve ser usado dentro de ModalProvider");
  return ctx;
}
