"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SkyShader } from "@/components/ui/sky-shader";
import { IconLibraryPlusFilled, IconX } from "@tabler/icons-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCallback, useRef, useState, type ComponentType, type ReactNode } from "react";
import { singleRecordDetails, spring, type RecordType, type SingleRecordType } from "../config";
import type { DisciplineOption } from "../types";

import { NewRecordPicker } from "../picker";
import { TaskForm } from "./task-form";
import { EvaluationForm } from "./evaluation-form";
import { DisciplineForm } from "./discipline-form";
import { MaterialForm } from "./material-form";
import { AbsenceForm } from "./absence-form";
import { ShortcutForm } from "./shortcut-form";
import { CalendarForm, type CalendarFormExtras } from "./calendar-form";
import { ScheduleForm, type ScheduleFormExtras } from "./schedule-form";

type NewRecordFormProps = {
  disciplines: DisciplineOption[];
  onClose: () => void;
  onBack?: () => void;
  calendar?: CalendarFormExtras;
  schedule?: ScheduleFormExtras;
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
  calendar?: CalendarFormExtras;
  schedule?: ScheduleFormExtras;
};

const forms = {
  task: TaskForm,
  evaluation: EvaluationForm,
  discipline: DisciplineForm,
  material: MaterialForm,
  absence: AbsenceForm,
  shortcut: ShortcutForm,
  calendar: CalendarForm,
  schedule: ScheduleForm,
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
  disabled = false,
}: {
  label?: string;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <DialogTrigger
      render={
        <Button size="lg" className={cn("h-12", className)} disabled={disabled}>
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
  const calendar = isSingleForm ? props.calendar : undefined;
  const schedule = isSingleForm ? props.schedule : undefined;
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

  const details = selected ? singleRecordDetails[selected] : null;
  const HeaderIcon = details?.Icon ?? IconLibraryPlusFilled;
  // Num formulário único vale o texto de quem abriu; no seletor, o do registro escolhido.
  const title = (isSingleForm ? props.title : undefined) ?? details?.label ?? props.title ?? "Novo registro";
  const description = (isSingleForm ? props.description : undefined) ?? details?.description ?? props.description ?? "Escolha o que você quer adicionar agora.";

  return (
    <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-2 sm:max-w-lg">
      <MotionConfig reducedMotion="user">
      <SkyShader still>
        <div className="absolute inset-0 bg-[#10308F]/35" />
        <div className="relative flex items-start gap-3 p-4 text-white sm:p-5">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={selected ?? "picker"} initial={{ opacity: 0, scale: 0.6, rotate: -12 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.6 }} transition={spring} className="mt-0.5 shrink-0">
              <HeaderIcon className="size-7" aria-hidden />
            </motion.span>
          </AnimatePresence>
          <DialogHeader className="flex-1 gap-1 pr-0">
            <DialogTitle className="text-xl text-white">{title}</DialogTitle>
            <DialogDescription className="text-white/85">{description}</DialogDescription>
          </DialogHeader>
          <DialogClose render={<Button variant="secondary" size="icon-sm" aria-label="Fechar" className="relative after:absolute after:-inset-1.5 after:content-['']" />}>
            <IconX aria-hidden />
          </DialogClose>
        </div>
      </SkyShader>

      <div className="px-3 pt-5 pb-3 sm:px-4">
      <motion.div initial={false} animate={{ height }} transition={spring} className="overflow-hidden">
        <div ref={measureRef} className="relative">
          <AnimatePresence mode="popLayout" initial={false}>
            {ActiveForm ? (
              <motion.div key="form" exit={fade}>
                <ActiveForm
                  key={calendar ? `${selected}-${calendar.defaults?.kind}-${calendar.defaults?.date}-${calendar.defaults?.time}` : schedule ? `${selected}-${schedule.defaults?.disciplineId}-${schedule.defaults?.scheduleId}-${schedule.defaults?.startTime}` : selected}
                  disciplines={disciplines}
                  onClose={onClose}
                  onBack={onBack}
                  calendar={calendar}
                  schedule={schedule}
                />
              </motion.div>
            ) : onSelect ? (
              <motion.div key="picker" exit={fade}>
                <NewRecordPicker onSelect={onSelect} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.div>
      </div>
      </MotionConfig>
    </DialogContent>
  );
}
