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
import { IconFileTypePdf, IconLink, IconSearch } from "@tabler/icons-react";
import * as React from "react";
import { useArquivosContext } from "./context";

export function SearchDialog() {
  const [open, setOpen] = React.useState(false);
  const { materials, downloadMaterial } = useArquivosContext();

  const documents = materials.filter(
    (m) => m.type.toUpperCase() !== "LINK" && m.type.toUpperCase() !== "SHORTCUT",
  );
  const links = materials.filter(
    (m) => m.type.toUpperCase() === "LINK" || m.type.toUpperCase() === "SHORTCUT",
  );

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
            {documents.length > 0 && (
              <CommandGroup heading="Documentos & Arquivos">
                {documents.map((doc) => (
                  <CommandItem
                    key={doc.id}
                    value={`${doc.title} ${doc.discipline?.name ?? ""}`}
                    onSelect={() => {
                      setOpen(false);
                      downloadMaterial(doc);
                    }}
                    className="cursor-pointer"
                  >
                    <IconFileTypePdf className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="flex flex-col">
                      <span>{doc.title}</span>
                      {doc.discipline?.name && (
                        <span className="text-xs text-muted-foreground">
                          {doc.discipline.name}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {links.length > 0 && (
              <CommandGroup heading="Links Rápidos">
                {links.map((link) => (
                  <CommandItem
                    key={link.id}
                    value={`${link.title} ${link.discipline?.name ?? ""}`}
                    onSelect={() => {
                      setOpen(false);
                      downloadMaterial(link);
                    }}
                    className="cursor-pointer"
                  >
                    <IconLink className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="flex flex-col">
                      <span>{link.title}</span>
                      {link.discipline?.name && (
                        <span className="text-xs text-muted-foreground">
                          {link.discipline.name}
                        </span>
                      )}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
