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
import { IconLink, IconSearch } from "@tabler/icons-react";
import * as React from "react";
import { FileIcon } from "../file-icon";
import { useArquivosContext } from "./context";

export function SearchDialog() {
  const [open, setOpen] = React.useState(false);
  const { materials, openMaterial, openPreview } = useArquivosContext();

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
        variant="secondary"
        className="size-12 text-foreground"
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
                      openPreview(doc, documents);
                    }}
                    className="cursor-pointer"
                  >
                    <FileIcon material={doc} className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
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
                      void openMaterial(link);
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
