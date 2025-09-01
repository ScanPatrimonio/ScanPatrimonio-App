
"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useVirtualizer } from '@tanstack/react-virtual';
import { Search, X, PlusCircle, Loader2 } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";

interface SelectionDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSelect: (value: string) => void;
  options: string[] | undefined;
  isLoading?: boolean;
  title: string;
  description?: string;
  searchPlaceholder?: string;
  onSearchChange: (query: string) => void;
  onAddNew?: (value: string) => Promise<void> | void;
  shouldCloseOnSelect?: boolean;
  currentValue?: string;
}

export function SelectionDialog({
  isOpen,
  onOpenChange,
  onSelect,
  options = [],
  isLoading = false,
  title,
  description,
  searchPlaceholder = "Buscar...",
  onSearchChange,
  onAddNew,
  shouldCloseOnSelect = true,
  currentValue,
}: SelectionDialogProps) {
  const [internalSearchTerm, setInternalSearchTerm] = React.useState("");
  const debouncedSearchTerm = useDebounce(internalSearchTerm, 300);

  const [touchStart, setTouchStart] = React.useState<number | null>(null);
  const [touchEnd, setTouchEnd] = React.useState<number | null>(null);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  React.useEffect(() => {
      onSearchChange(debouncedSearchTerm);
  }, [debouncedSearchTerm, onSearchChange]);
  
  const getFilteredOptions = () => {
    if (!options) return [];
    const searchTermLower = debouncedSearchTerm.toLowerCase().trim();
    if (!searchTermLower) return options;
    return options.filter(opt => opt.toLowerCase().includes(searchTermLower));
  };
  
  const filteredOptions = getFilteredOptions();

  const displayOptions = React.useMemo(() => {
    const searchTermLower = internalSearchTerm.toLowerCase().trim();
    if (!onAddNew || !searchTermLower) return filteredOptions;

    const exists = filteredOptions.some(opt => opt.toLowerCase().trim() === searchTermLower);
    if (!exists && !isLoading) {
        return [`+ Adicionar "${internalSearchTerm}"`, ...filteredOptions];
    }
    
    return filteredOptions;
  }, [filteredOptions, internalSearchTerm, onAddNew, isLoading]);

  const listRef = React.useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: displayOptions.length,
    getScrollElement: () => listRef.current,
    estimateSize: () => isMobile ? 48 : 40,
    overscan: 10,
  });

  const handleSelect = async (option: string) => {
    // Differentiate scroll from tap on mobile
    const isScrolling = touchStart !== null && touchEnd !== null && Math.abs(touchEnd - touchStart) > 10;
    setTouchStart(null);
    setTouchEnd(null);
    if (isMobile && isScrolling) {
      return;
    }

    let finalValue = option;
    if (option.startsWith("+ Adicionar") && onAddNew) {
      finalValue = internalSearchTerm.trim().toUpperCase();
      await onAddNew(finalValue);
    }
    
    onSelect(finalValue);
    
    if (shouldCloseOnSelect) {
      onOpenChange(false);
    }
  };

  React.useEffect(() => {
    if (isOpen) {
        setInternalSearchTerm("");
        onSearchChange("");
        setTimeout(() => inputRef.current?.focus(), 100);
        // Ensure virtualizer recalculates on open
        requestAnimationFrame(() => rowVirtualizer.measure());
    }
  }, [isOpen, onSearchChange, rowVirtualizer]);
  
  const renderList = () => {
      if (isLoading && displayOptions.length === 0) {
          return (
              <div className="absolute inset-0 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
          );
      }
      if (displayOptions.length === 0) {
          return (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground p-6 text-center">
                  {internalSearchTerm ? `Nenhum resultado para "${internalSearchTerm}"` : "Nenhuma opção disponível"}
              </div>
          );
      }
      return (
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualItem) => {
              const option = displayOptions[virtualItem.index];
              const isAddNew = option.startsWith("+ Adicionar");
              const isSelected = currentValue === option;

              return (
                <div
                  key={virtualItem.key}
                  className={cn(
                      'absolute w-full px-4 py-3 cursor-pointer flex items-center transition-colors',
                      isAddNew ? 'bg-primary/10 text-primary hover:bg-primary/20' : 'hover:bg-primary/20',
                      isSelected && !isAddNew ? 'bg-primary/20' : ''
                  )}
                  style={{
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                    minHeight: isMobile ? '48px' : '40px',
                  }}
                  onClick={() => handleSelect(option)}
                >
                  {isAddNew && <PlusCircle className="mr-2 h-4 w-4" />}
                  <span className="truncate">{option}</span>
                </div>
              );
            })}
          </div>
      );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent 
        className="max-w-lg max-h-[80vh] h-[80vh] flex flex-col p-0"
        onInteractOutside={(e) => isMobile && e.preventDefault()}
        onEscapeKeyDown={(e) => isMobile && e.preventDefault()}
      >
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        
        <div className="px-6 py-4 border-b sticky top-0 bg-background z-10">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              ref={inputRef}
              placeholder={searchPlaceholder}
              value={internalSearchTerm}
              onChange={(e) => setInternalSearchTerm(e.target.value)}
              className="pl-10 pr-10"
            />
            {internalSearchTerm && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={() => setInternalSearchTerm("")}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <div 
          ref={listRef} 
          className="flex-1 overflow-y-auto relative"
          onTouchStart={(e) => setTouchStart(e.touches[0].clientY)}
          onTouchEnd={(e) => setTouchEnd(e.changedTouches[0].clientY)}
        >
          {renderList()}
        </div>
      </DialogContent>
    </Dialog>
  );
}

    