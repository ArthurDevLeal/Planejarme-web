"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useForgotPassword } from "@/hooks/use-auth";
import { ForgotPasswordFormSchema } from "@/schemas/auth/forgot-password-form-schema";
import { ApiException } from "@/types/api";

import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { IconLoader2, IconMailForward } from "@tabler/icons-react";
import { useState } from "react";

export function FormComp() {
  const { requestReset, isRequesting } = useForgotPassword();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm({ schema: ForgotPasswordFormSchema });

  const handleSubmit: SubmitHandler<typeof ForgotPasswordFormSchema> = async ({ email }) => {
    try {
      await requestReset({ email });
      setSentTo(email);
    } catch (err) {
      toast.add({
        type: "error",
        title: "Não foi possível enviar o link",
        description: err instanceof ApiException ? err.message : "Tente novamente em instantes.",
      });
    }
  };

  // A resposta é a mesma exista ou não a conta, então o texto também não confirma o cadastro.
  if (sentTo) {
    return (
      <div role="status" className="flex w-full flex-col gap-4 text-center">
        <p className="text-sm text-foreground">
          Se existir uma conta com <span className="font-semibold break-all">{sentTo}</span>, o link chega em
          instantes.
        </p>
        <p className="text-xs text-muted-foreground">
          Confira também a caixa de spam. O link vale por 30 minutos e só pode ser usado uma vez.
        </p>
        <Button type="button" variant="outline" className="h-11" onClick={() => setSentTo(null)}>
          Usar outro e-mail
        </Button>
      </div>
    );
  }

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex min-w-0 w-full flex-col gap-4">
      <FormischField of={form} path={["email"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
            <FieldLabel htmlFor="email" className="text-xs font-semibold text-foreground">
              Email
            </FieldLabel>
            <Input
              {...field.props}
              id="email"
              type="email"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Digite seu email aqui..."
              autoComplete="email"
              disabled={isRequesting}
              className="h-11 rounded-2xl border-none text-xs placeholder:text-muted-foreground focus-visible:ring-1 font-medium"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button type="submit" className="h-11" disabled={isRequesting}>
        {isRequesting ? (
          <>
            <IconLoader2 className="h-4 w-4 animate-spin" />
            <span>Enviando...</span>
          </>
        ) : (
          <>
            <span>Enviar link</span>
            <IconMailForward className="h-4 w-4" />
          </>
        )}
      </Button>
    </Form>
  );
}
