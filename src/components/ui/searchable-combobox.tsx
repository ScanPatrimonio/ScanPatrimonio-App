"use client"

import * as React from "react"
import { useVirtualizer } from '@tanstack/react-virtual'
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
  CommandGroup,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface SearchableComboboxProps {
  id?: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  inputPlaceholder?: string;
  emptyPlaceholder?: string;
}

export function SearchableCombobox({
  id,
  options,
  value,
  onChange,
  placeholder = "Selecione uma opção",
  inputPlaceholder = "Buscar...",
  emptyPlaceholder = "Nenhuma opção encontrada."
}: SearchableComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [searchTerm, setSearchTerm] = React.useState("")

  const filteredOptions = React.useMemo(() => {
    if (!searchTerm) return options;
    return options.filter(option => 
      option.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [options, searchTerm]);

  const parentRef = React.useRef<HTMLDivElement>(null);
  
  const rowVirtualizer = useVirtualizer({
      count: filteredOptions.length,
      getScrollElement: () => parentRef.current,
      estimateSize: () => 35,
      overscan: 5,
  });

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue === value ? "" : selectedValue);
    setOpen(false);
    setSearchTerm("");
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          onClick={() => setOpen(true)}
        >
          <span className="truncate">{value || placeholder}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-[--radix-popover-trigger-width] p-0"
        align="start"
        side="bottom"
      >
        <Command shouldFilter={false}>
          <CommandInput 
            placeholder={inputPlaceholder}
            value={searchTerm}
            onValueChange={setSearchTerm}
            autoFocus
          />
          <CommandList ref={parentRef} className="max-h-[300px]">
            {filteredOptions.length === 0 ? (
              <CommandEmpty>{emptyPlaceholder}</CommandEmpty>
            ) : (
              <CommandGroup style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}>
                {rowVirtualizer.getVirtualItems().map(virtualItem => {
                    const option = filteredOptions[virtualItem.index];
                    return (
                        <CommandItem
                            key={virtualItem.key}
                            value={option}
                            onSelect={() => handleSelect(option)}
                            className="absolute w-full"
                            style={{
                                transform: `translateY(${virtualItem.start}px)`,
                                height: `${virtualItem.size}px`,
                            }}
                        >
                            <Check
                                className={cn(
                                "mr-2 h-4 w-4",
                                value === option ? "opacity-100" : "opacity-0"
                                )}
                            />
                            <span className="truncate">{option}</span>
                        </CommandItem>
                    );
                })}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}