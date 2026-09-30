"use client";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { IconSearch } from "@tabler/icons-react";
import * as React from "react";

export function SearchDialog() {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        size="icon-lg"
        className="size-12"
        aria-label="Pesquisar arquivos"
      >
        <IconSearch />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput placeholder="Pesquisar arquivos e materiais..." />
          <CommandList>
            <CommandEmpty>Nenhum resultado encontrado.</CommandEmpty>
            <CommandGroup heading="Sugestões">
              <CommandItem>PDFs recentes</CommandItem>
              <CommandItem>Links de Algoritmos</CommandItem>
              <CommandItem>Materiais compartilhados</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
