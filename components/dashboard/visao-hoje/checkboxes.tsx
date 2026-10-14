"use client";
import { Checkbox } from "@/components/ui/checkbox";
import type { ReactNode } from "react";

type CheckboxProps = {
  id: string;
  checked: boolean;
  disabled?: boolean;
  onSave: (id: string, checked: boolean) => void;
};
export function TaskCheckbox({ id, title, checked, disabled, onSave }: CheckboxProps & { title: string }) {
  return <Checkbox className="size-6" aria-label={`Concluir ${title}`} checked={checked} disabled={disabled}
    onCheckedChange={(value) => onSave(id, value)} />;
}
export function AttendanceCheckbox({ id, subject, checked, disabled, onSave }: CheckboxProps & { subject: string }) {
  return <Checkbox className="size-6 ml-auto" aria-label={`Presença em ${subject}`} checked={checked} disabled={disabled}
    onCheckedChange={(value) => onSave(id, value)} />;
}
export type RenderCheckbox<T> = (item: T) => ReactNode;
