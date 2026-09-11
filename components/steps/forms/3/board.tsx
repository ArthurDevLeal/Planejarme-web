"use client";

import { useState } from "react";
import Footer from "../../footer";
import { ShortcutCard } from "./card";
import { ShortcutForm } from "./form";
import type { Shortcut } from "./types";

const defaultShortcuts: Shortcut[] = [
  { id: "shortcut-1", name: "Nome do atalho", link: "https://nomedolink.com.br" },
  { id: "shortcut-2", name: "Nome do atalho", link: "https://nomedolink.com.br" },
  { id: "shortcut-3", name: "Nome do atalho", link: "https://nomedolink.com.br" },
  { id: "shortcut-4", name: "Nome do atalho", link: "https://nomedolink.com.br" },
];

export function ShortcutBoard() {
  const [shortcuts, setShortcuts] = useState(defaultShortcuts);

  function addShortcut(values: { name: string; link: string }) {
    setShortcuts((current) => [...current, { ...values, id: crypto.randomUUID() }]);
  }

  function removeShortcut(id: string) {
    setShortcuts((current) => current.filter((shortcut) => shortcut.id !== id));
  }

  return (
    <section className="flex w-full max-w-200 flex-col gap-5" aria-label="Cadastro de atalhos">
      <ShortcutForm onAdd={addShortcut} />
      <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
        {shortcuts.map((shortcut) => (
          <ShortcutCard key={shortcut.id} shortcut={shortcut} onRemove={removeShortcut} />
        ))}
      </div>
      <Footer actionLabel="Finalizar configuração" showSkip={false} />
    </section>
  );
}
