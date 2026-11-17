"use client";

import Link from "next/link";
import { useState } from "react";
import { useSWRConfig } from "swr";
import { IconChevronRight, IconDots, IconTrash } from "@tabler/icons-react";
import { invalidateResource } from "@/api/invalidate";
import { flashcardsApi } from "@/api/resources";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useAllDecks } from "@/hooks/use-flashcards";
import { useUserDashboard } from "@/hooks/use-user-dashboard";
import { cn } from "@/lib/utils";
import { DECK_SIZES, type DeckList, type DeckSize } from "@/schemas/dashboard/flashcard-schema";
import { ApiException } from "@/types/api";
import { GenerateDeckDialog } from "./generate-dialog";

type DeckItem = DeckList["decks"][number];
const SIZE_OPTIONS = DECK_SIZES.map((size) => ({ value: String(size) as `${DeckSize}`, label: `${size} cartões` }));

function DeleteDeckDialog({ deck, onClose }: { deck: DeckItem | null; onClose: () => void }) {
  const { mutate } = useSWRConfig();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!deck) return;
    setBusy(true);
    try {
      await flashcardsApi.remove(deck.id);
      void invalidateResource("flashcards", mutate);
      onClose();
    } catch (error) {
      toast.add({ type: "error", title: "Não foi possível apagar", description: error instanceof ApiException ? error.message : "Tente de novo em instantes." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={deck !== null} onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Apagar baralho?</DialogTitle>
          <DialogDescription>{deck?.title} e o seu progresso de revisão serão apagados. Não dá para desfazer.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={busy}>Cancelar</Button>
          <Button variant="destructive" onClick={() => void remove()} disabled={busy}>Apagar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Página Flashcards: gerar baralhos por disciplina e estudar o que vence hoje. */
export function FlashcardsContent() {
  const { dashboard } = useUserDashboard({});
  const { decks, usage, isLoading } = useAllDecks();
  const disciplines = dashboard?.disciplines ?? [];
  const [chosen, setChosen] = useState("");
  const [size, setSize] = useState<`${DeckSize}`>("10");
  const [open, setOpen] = useState(false);
  const [toDelete, setToDelete] = useState<DeckItem | null>(null);
  const disciplineId = chosen || disciplines[0]?.id || "";

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-4">
      <Dashboard.Header headerTitle="Flashcards" message="Cartões feitos dos seus materiais, com revisão espaçada para fixar o conteúdo." />
      <div className="flex min-w-0 flex-col gap-5">
        <Dashboard.Card aria-labelledby="novo-baralho">
          <Dashboard.Card.Header>
            <Dashboard.Card.Title id="novo-baralho">Novo baralho</Dashboard.Card.Title>
            <Dashboard.Card.Description>
              Escolha a disciplina; os cartões saem só dos materiais com texto (PDF, Word ou TXT).
              {usage && <> Você usou {usage.used} de {usage.limit} baralhos este mês.</>}
            </Dashboard.Card.Description>
          </Dashboard.Card.Header>
          {disciplines.length === 0 ? (
            <p className="text-sm text-muted-foreground">Adicione uma disciplina e envie materiais para gerar o primeiro baralho.</p>
          ) : (
            <div className="flex flex-col gap-3 @lg/card:flex-row @lg/card:items-end">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Label htmlFor="deck-discipline">Disciplina</Label>
                <select
                  id="deck-discipline"
                  className="h-12 rounded-full bg-[rgb(255_255_255/0.92)] px-4 text-sm ring-1 ring-foreground/[0.07] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  value={disciplineId}
                  onChange={(event) => setChosen(event.target.value)}
                >
                  {disciplines.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <span id="deck-size" className="text-xs font-medium text-muted-foreground">Tamanho</span>
                <SegmentedSwitch aria-labelledby="deck-size" value={size} onValueChange={setSize} options={SIZE_OPTIONS} className="w-full [&>button]:flex-1" />
              </div>
              <Button size="lg" className="h-12" onClick={() => setOpen(true)}>Gerar baralho</Button>
              <GenerateDeckDialog disciplineId={disciplineId} count={Number(size) as DeckSize} open={open} onOpenChange={setOpen} />
            </div>
          )}
        </Dashboard.Card>

        <Dashboard.Card aria-labelledby="seus-baralhos">
          <Dashboard.Card.Header>
            <Dashboard.Card.Title id="seus-baralhos">Seus baralhos</Dashboard.Card.Title>
          </Dashboard.Card.Header>
          {isLoading ? (
            <div className="flex flex-col gap-2">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-16 rounded-[22px]" />)}</div>
          ) : !decks || decks.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum baralho ainda. O primeiro aparece aqui assim que for gerado.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {decks.map((deck) => (
                <li key={deck.id} className="flex min-h-16 min-w-0 items-center gap-2 rounded-[22px] bg-foreground/[0.035] p-2 pl-4">
                  <Link
                    href={`/dashboard/flashcards/${encodeURIComponent(deck.id)}`}
                    className="min-w-0 flex-1 rounded-xl py-1.5 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <span className="block truncate text-sm font-semibold">{deck.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{deck.disciplineName}</span>
                    <span className="block text-xs text-muted-foreground tabular-nums">
                      {deck.cardCount} {deck.cardCount === 1 ? "cartão" : "cartões"} · {deck.dueCount} para revisar hoje
                    </span>
                  </Link>
                  <Button
                    variant={deck.dueCount > 0 ? "default" : "secondary"}
                    className={cn("shrink-0", deck.dueCount === 0 && "text-muted-foreground")}
                    nativeButton={false}
                    render={<Link href={`/dashboard/flashcards/${encodeURIComponent(deck.id)}`} />}
                  >
                    Estudar <IconChevronRight aria-hidden />
                  </Button>
                  <Menu>
                    <MenuTrigger render={<Button type="button" variant="ghost" size="icon-lg" className="size-11 shrink-0 text-muted-foreground md:size-9" aria-label={`Ações de ${deck.title}`} />}>
                      <IconDots className="size-4.5" stroke={1.6} />
                    </MenuTrigger>
                    <MenuContent>
                      <MenuItem destructive onClick={() => setToDelete(deck)}><IconTrash stroke={1.6} /> Apagar baralho</MenuItem>
                    </MenuContent>
                  </Menu>
                </li>
              ))}
            </ul>
          )}
        </Dashboard.Card>
      </div>
      <DeleteDeckDialog deck={toDelete} onClose={() => setToDelete(null)} />
    </div>
  );
}
