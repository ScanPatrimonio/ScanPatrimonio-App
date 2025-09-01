"use client";

import { useState, useCallback, useEffect } from 'react';

type ModalController = {
  id: string;
  onClose: () => void;
  zIndex: number;
};

// This hook manages modal layers to handle the Android back button correctly.
export function useModalStack() {
  const [stack, setStack] = useState<ModalController[]>([]);

  const addToStack = useCallback((id: string, onClose: () => void, zIndex: number) => {
    setStack(prevStack => {
      // Avoid adding duplicates
      if (prevStack.some(modal => modal.id === id)) {
        return prevStack;
      }
      const newStack = [...prevStack, { id, onClose, zIndex }];
      // Sort by zIndex to ensure the topmost modal is at the end
      newStack.sort((a, b) => a.zIndex - b.zIndex);
      return newStack;
    });
  }, []);

  const removeFromStack = useCallback((id: string) => {
    setStack(prevStack => prevStack.filter(modal => modal.id !== id));
  }, []);

  const closeTopModal = useCallback(() => {
    if (stack.length > 0) {
      const topModal = stack[stack.length - 1];
      topModal.onClose();
      // The onClose function should trigger a state change that removes it from the stack
      return true;
    }
    return false;
  }, [stack]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      // If our stack is not empty, we handle the back event.
      if (stack.length > 0) {
        closeTopModal();
        // The pushState is to "catch" the back event again if another modal is under it.
        history.pushState(null, '');
      }
    };

    // When the first modal is added, we push a state to the history.
    if (stack.length === 1) {
      history.pushState(null, '');
    }
    
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [stack, closeTopModal]);

  return {
    addToStack,
    removeFromStack,
    closeTopModal,
    isModalOpen: stack.length > 0,
  };
}