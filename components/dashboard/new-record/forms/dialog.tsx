"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { IconLibraryPlusFilled } from "@tabler/icons-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState, type ComponentType, type ReactNode } from "react";
import { spring, type RecordType, type SingleRecordType } from "../config";
import type { DisciplineOption } from "../types";

import { NewRecordPicker } from "../picker";
import { TaskForm } from "./task-form";
import { EvaluationForm } from "./evaluation-form";
import { DisciplineForm } from "./discipline-form";
import { MaterialForm } from "./material-form";
import { AbsenceForm } from "./absence-form";
import { ShortcutForm } from "./shortcut-form";

type NewRecordFormProps = {
  disciplines: DisciplineOption[];
  onClose: () => void;
  onBack?: () => void;
};

type NewRecordContentBaseProps = {
  onClose: () => void;
  disciplines: DisciplineOption[];
  title?: string;
  description?: string;
};

type NewRecordPickerContentProps = NewRecordContentBaseProps & {
  mode?: "picker";
  selected: RecordType | null;
  onSelect: (id: RecordType) => void;
  onBack?: () => void;
};

type NewRecordSingleFormContentProps = NewRecordContentBaseProps & {
  mode: "single-form";
  type: SingleRecordType;
};

const forms = {
  task: TaskForm,
  evaluation: EvaluationForm,
  discipline: DisciplineForm,
  material: MaterialForm,
  absence: AbsenceForm,
  shortcut: ShortcutForm,
} satisfies Record<SingleRecordType, ComponentType<NewRecordFormProps>>;

const fade = { opacity: 0, transition: { duration: 0.15 } };

export function NewRecordRoot({
  open,
  onOpenChange,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children}
    </Dialog>
  );
}

export function NewRecordTrigger({
  label = "Novo registro",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <DialogTrigger
      render={
        <Button size="lg" className={cn("h-12", className)}>
          <IconLibraryPlusFilled /> {label}
        </Button>
      }
    />
  );
}

export function NewRecordContent(props: NewRecordPickerContentProps | NewRecordSingleFormContentProps) {
  const { onClose, disciplines } = props;
  const isSingleForm = props.mode === "single-form";
  const selected = isSingleForm ? props.type : props.selected;
  const onBack = isSingleForm ? undefined : props.onBack;
  const onSelect = isSingleForm ? undefined : props.onSelect;
  const ActiveForm = selected ? forms[selected] : null;

  const [height, setHeight] = useState<number | "auto">("auto");
  const observerRef = useRef<ResizeObserver | null>(null);
  const measureRef = useCallback((el: HTMLDivElement | null) => {
    observerRef.current?.disconnect();
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(el);
    observerRef.current = observer;
  }, []);

  return (
    <DialogContent className="min-w-lg">
      <DialogHeader>
        <DialogTitle>{props.title ?? "Novo registro"}</DialogTitle>
        <DialogDescription>
          {props.description ?? "Selecione o que você deseja adicionar agora"}
        </DialogDescription>
      </DialogHeader>

      <motion.div initial={false} animate={{ height }} transition={spring} className="overflow-hidden">
        <div ref={measureRef} className="relative">
          <AnimatePresence mode="popLayout" initial={false}>
            {ActiveForm ? (
              <motion.div key="form" exit={fade}>
                <ActiveForm disciplines={disciplines} onClose={onClose} onBack={onBack} />
              </motion.div>
            ) : onSelect ? (
              <motion.div key="picker" exit={fade}>
                <NewRecordPicker onSelect={onSelect} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.div>
    </DialogContent>
  );
}
