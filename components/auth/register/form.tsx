import { getRef } from "@/lib/referral";
import { takeReturnTo } from "@/lib/auth/return-to";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { toast } from "@/components/ui/toast";
import { useSignIn } from "@/hooks/use-auth";
import { useCreateUser } from "@/hooks/use-user";
import { FormSchema } from "@/schemas/auth/register-form-schema";
import { ApiException } from "@/types/api";

import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { IconDoorExit, IconLoader2 } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

export function FormComp() {
  const { createUser, isCreating } = useCreateUser();
  const { signIn, isSigningIn } = useSignIn();
  const isBusy = isCreating || isSigningIn;
  const router = useRouter();

  const form = useForm({ schema: FormSchema });

  const handleSubmit: SubmitHandler<typeof FormSchema> = async (formData) => {
    try {
      await createUser({
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        phone: formData.number,
        ref: getRef(),
      });
    } catch (err) {
      if (err instanceof ApiException) {
        toast.add({
          type: "error",
          title: "Não foi possível criar a conta",
          description: err.message,
        });
      } else {
        toast.add({
          type: "error",
          title: "Erro inesperado",
          description: "Tente novamente em instantes.",
        });
      }
      return;
    }

    try {
      await signIn({ email: formData.email, password: formData.password });
      // Quem veio por um link (ex.: link da turma) volta para ele em vez de ir à escolha de plano.
      router.push(takeReturnTo() ?? "/planos");
    } catch {
      toast.add({ title: "Conta criada!", description: "Entre com seu e-mail e senha para continuar." });
      router.push("/auth/login");
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormischField of={form} path={["fullName"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="fullName" className="text-sm font-medium text-foreground">
                Nome completo
              </FieldLabel>
              <Input
                {...field.props}
                id="fullName"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Seu nome"
                autoComplete="name"
                disabled={isBusy}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["number"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="number" className="text-sm font-medium text-foreground">
                Telefone
              </FieldLabel>
              <Input
                {...field.props}
                id="number"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="(00) 00000-0000"
                autoComplete="tel"
                disabled={isBusy}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </div>

      <FormischField of={form} path={["email"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
            <FieldLabel htmlFor="email" className="text-sm font-medium text-foreground">
              Email
            </FieldLabel>
            <Input
              {...field.props}
              id="email"
              type="email"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="seu@email.com"
              autoComplete="email"
              disabled={isBusy}
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["password"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
            <FieldLabel htmlFor="password" className="text-sm font-medium text-foreground">
              Senha
            </FieldLabel>
            <PasswordInput
              {...field.props}
              id="password"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Sua senha"
              autoComplete="new-password"
              disabled={isBusy}
            />

            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button type="submit" disabled={isBusy}>
        {isBusy ? (
          <>
            <IconLoader2 className="h-4 w-4 animate-spin" />
            <span>Criando conta...</span>
          </>
        ) : (
          <>
            <span>Criar conta</span>
            <IconDoorExit className="h-4 w-4" />
          </>
        )}
      </Button>
    </Form>
  );
}
