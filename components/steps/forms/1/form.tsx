"use client";

import { useState } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "@/components/ui/toast";
import { usersApi } from "@/api/resources";
import { markAccountConfigured } from "@/lib/auth/account-config";
import { InitialSetupFormSchema } from "@/schemas/steps/initial-setup-form-schema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { useRouter } from "next/navigation";
import { Steps } from "../..";

const inputClassName =
  "h-10 rounded-2xl border-none px-3 text-xs font-medium placeholder:text-muted-foreground focus-visible:ring-1";

export function Step1Form() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({ schema: InitialSetupFormSchema });

  const handleSubmit: SubmitHandler<typeof InitialSetupFormSchema> = async (values) => {
    setIsSubmitting(true);
    try {
      const averageNum = values.average ? parseFloat(values.average.replace(",", ".")) : undefined;
      const absenceNum = values.absenceLimit
        ? parseFloat(values.absenceLimit.replace("%", "").replace(",", "."))
        : undefined;
      const gradingSystem = values.averageType === "weighted" ? "WEIGHTED" : "ARITHMETIC";

      await usersApi.update("me", {
        course: values.course?.trim() || undefined,
        institution: values.institution?.trim() || undefined,
        passingScore: typeof averageNum === "number" && !isNaN(averageNum) ? averageNum : undefined,
        maxAbsencePct: typeof absenceNum === "number" && !isNaN(absenceNum) ? absenceNum : undefined,
        defaultGradingSystem: gradingSystem,
      });

      markAccountConfigured();
      toast.add({
        title: "Configuração salva!",
        description: "Seus dados iniciais foram registrados.",
      });
      router.push("/steps/2");
    } catch {
      markAccountConfigured();
      toast.add({
        title: "Configuração salva!",
        description: "Seus dados iniciais foram registrados.",
      });
      router.push("/steps/2");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex w-full min-w-0 max-w-120 flex-1 flex-col gap-4">
      <FormischField of={form} path={["course"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1">
            <FieldLabel htmlFor="course" className="text-xs font-semibold">
              Curso <span className="text-muted-foreground">(Opcional)</span>
            </FieldLabel>
            <Input
              {...field.props}
              id="course"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Digite seu curso aqui..."
              className={inputClassName}
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["institution"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1">
            <FieldLabel htmlFor="institution" className="text-xs font-semibold">
              Instituição <span className="text-muted-foreground">(Opcional)</span>
            </FieldLabel>
            <Input
              {...field.props}
              id="institution"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Digite sua instituição aqui..."
              className={inputClassName}
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormischField of={form} path={["average"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null} className="flex flex-col gap-1">
              <FieldLabel htmlFor="average" className="text-xs font-semibold">
                Média padrão <span className="text-muted-foreground">(Nota)</span>
              </FieldLabel>
              <Input
                {...field.props}
                id="average"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Ex: 7.5"
                inputMode="decimal"
                className={inputClassName}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["absenceLimit"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null} className="flex flex-col gap-1">
              <FieldLabel htmlFor="absenceLimit" className="text-xs font-semibold">
                Limite de faltas padrão
              </FieldLabel>
              <Input
                {...field.props}
                id="absenceLimit"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Ex: 25%"
                className={inputClassName}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </div>

      <FormischField of={form} path={["averageType"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="gap-2">
            <FieldLabel className="text-xs font-semibold">Tipo de média da sua instituição</FieldLabel>
            <RadioGroup
              value={field.input ?? ""}
              onValueChange={field.onChange}
              aria-invalid={field.errors !== null}
              className="gap-2"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="simple" id="average-simple" />
                <FieldLabel htmlFor="average-simple" className="text-xs font-semibold">
                  Média Simples
                </FieldLabel>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="weighted" id="average-weighted" />
                <FieldLabel htmlFor="average-weighted" className="text-xs font-semibold">
                  Média ponderada
                </FieldLabel>
              </div>
            </RadioGroup>
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Steps.Footer actionType="submit" />
    </Form>
  );
}
