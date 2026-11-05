"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SegmentedSwitch } from "@/components/ui/segmented-switch";
import { InitialSetupFormSchema } from "@/schemas/steps/initial-setup-form-schema";
import { Form, Field as FormischField, setInput, SubmitHandler, useForm } from "@formisch/react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { Steps } from "../..";
import { useWizard } from "../../wizard-context";

const averageOptions = [
  { value: "simple", label: "Média simples" },
  { value: "weighted", label: "Média ponderada" },
];

export function Step1Form() {
  const { setup, setSetup } = useWizard();
  const form = useForm({ schema: InitialSetupFormSchema, initialInput: setup });
  const router = useRouter();

  const handleSubmit: SubmitHandler<typeof InitialSetupFormSchema> = () => {
    router.push("/steps/2");
  };

  // Os ids dos campos são as chaves de Setup; a prévia acompanha cada tecla.
  function mirrorInput(event: FormEvent<HTMLFormElement>) {
    const { id, value } = event.target as HTMLInputElement;
    setSetup((current) => ({ ...current, [id]: value }));
  }

  return (
    <Form of={form} onSubmit={handleSubmit} onInput={mirrorInput} className="flex w-full min-w-0 flex-1 flex-col gap-4">
      <FormischField of={form} path={["course"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
            <FieldLabel htmlFor="course" className="text-sm font-medium">
              Curso <span className="font-normal text-muted-foreground">(Opcional)</span>
            </FieldLabel>
            <Input
              {...field.props}
              id="course"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Ex: Engenharia de Software"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["institution"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
            <FieldLabel htmlFor="institution" className="text-sm font-medium">
              Instituição <span className="font-normal text-muted-foreground">(Opcional)</span>
            </FieldLabel>
            <Input
              {...field.props}
              id="institution"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Digite sua instituição"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
        <FormischField of={form} path={["average"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="average" className="text-sm font-medium">
                Média padrão
              </FieldLabel>
              <Input
                {...field.props}
                id="average"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Ex: 7.5"
                inputMode="decimal"
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["absenceLimit"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="absenceLimit" className="text-sm font-medium">
                Limite de faltas padrão
              </FieldLabel>
              <Input
                {...field.props}
                id="absenceLimit"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Ex: 25%"
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </div>

      <FormischField of={form} path={["averageType"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
            <span id="average-type-label" className="text-sm font-medium">
              Tipo de média da sua instituição
            </span>
            <SegmentedSwitch
              aria-labelledby="average-type-label"
              aria-invalid={field.errors !== null}
              value={field.input ?? ""}
              options={averageOptions}
              onValueChange={(value) => {
                const averageType = value as "simple" | "weighted";
                setInput(form, { path: ["averageType"], input: averageType });
                setSetup((current) => ({ ...current, averageType }));
              }}
              className="flex w-full"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Steps.Footer actionType="submit" />
    </Form>
  );
}
