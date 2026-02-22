"use client";

import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import React from "react";
import { IconSearch } from "@tabler/icons-react";

export function SearchProduct({
  search,
  setSearch,
}: {
  search: string;
  setSearch: (search: string) => void;
  selectedBrand: string | null;
  setSelectedBrand: (brand: string | null) => void;
  totalProducts?: number;
  totalAvailable?: number;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);


  const handleSearchChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  }, [setSearch]);

  // Focus input when space key is pressed (unless already typing in another input)
  React.useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Only focus if space is pressed and user is not typing in an input, textarea, etc.
      if (e.key === ' ' &&
        e.target instanceof HTMLElement &&
        e.target.tagName !== 'INPUT' &&
        e.target.tagName !== 'TEXTAREA' &&
        !e.target.isContentEditable) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, []);

  return (
    <div className="sticky top-0 left-0 right-0 flex items-center justify-center px-4 z-10">
      <InputGroup className="w-sm bg-card dark:bg-background">
        <InputGroupAddon align={'inline-start'}>
          <IconSearch/>
        </InputGroupAddon>
        <InputGroupInput
          ref={inputRef}
          placeholder="Buscar productos..."
          value={search}
          onChange={handleSearchChange}
        />
      </InputGroup>
    </div>
  )
}