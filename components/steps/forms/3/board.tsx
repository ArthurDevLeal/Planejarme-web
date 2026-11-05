"use client";

import { Button } from "@/components/ui/button";
import { IconArrowRight, IconLoader2 } from "@tabler/icons-react";
import { AnimatePresence, motion } from "motion/react";
import Footer from "../../footer";
import { useFinishWizard } from "../../use-finish-wizard";
import { useWizard } from "../../wizard-context";
import { ShortcutCard } from "./card";
import { ShortcutForm } from "./form";

export function ShortcutBoard() {
  const { shortcuts, setShortcuts } = useWizard();
  const { finish, isSaving } = useFinishWizard();

  function addShortcut(values: { name: string; link: string }) {
    setShortcuts((current) => [{ ...values, id: crypto.randomUUID() }, ...current]);
  }

  function removeShortcut(id: string) {
    setShortcuts((current) => current.filter((shortcut) => shortcut.id !== id));
  }

  return (
    <section className="flex w-full min-w-0 flex-1 flex-col gap-4" aria-label="Cadastro de atalhos">
      <ShortcutForm onAdd={addShortcut} />
      {shortcuts.length === 0 && (
        <p className="text-sm text-muted-foreground">Sem atalhos por enquanto. Você pode adicionar depois também.</p>
      )}
      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {shortcuts.map((shortcut) => (
            <motion.li
              key={shortcut.id}
              layout
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
            >
              <ShortcutCard shortcut={shortcut} onRemove={removeShortcut} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <Footer
        showSkip={false}
        action={
          <Button type="button" onClick={finish} disabled={isSaving} className="px-6 sm:ml-auto">
            {isSaving ? (
              <>
                <IconLoader2 className="size-4 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                Finalizar configuração
                <IconArrowRight className="size-4 transition-transform group-hover/button:translate-x-0.5" />
              </>
            )}
          </Button>
        }
      />
    </section>
  );
}
