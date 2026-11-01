"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useResetPassword } from "@/hooks/use-auth";
import { ResetPasswordFormSchema } from "@/schemas/auth/reset-password-form-schema";
import { ApiException, ErrorCode } from "@/types/api";

import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { IconLoader2, IconLock } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

const inputClass =
  "h-11 rounded-2xl border-none text-xs placeholder:text-muted-foreground focus-visible:ring-1 font-medium";

function LinkProblem({ message }: { message: string }) {
  return (
    <div role="alert" className="flex w-full flex-col gap-4 text-center">
      <p className="text-sm text-foreground">{message}</p>
      <Button nativeButton={false} render={<Link href="/auth/forgot-password" />} className="h-11">
        Pedir um novo link
      </Button>
    </div>
  );
}

export function FormComp() {
  const token = useSearchParams().get("token") ?? "";
  const router = useRouter();
  const { resetPassword, isResetting } = useResetPassword();
  const [expired, setExpired] = useState(false);
  const form = useForm({ schema: ResetPasswordFormSchema });

  const handleSubmit: SubmitHandler<typeof ResetPasswordFormSchema> = async ({ password }) => {
    try {
      await resetPassword({ token, password });
      toast.add({
        type: "success",
        title: "Senha redefinida",
        description: "Entre com a sua nova senha.",
      });
      router.push("/auth/login");
    } catch (err) {
      if (err instanceof ApiException && err.errorCode === ErrorCode.PASSWORD_RESET_TOKEN_EXPIRED) {
        setExpired(true);
        return;
      }
      toast.add({
        type: "error",
        title: "Não foi possível redefinir a senha",
        description: err instanceof ApiException ? err.message : "Tente novamente em instantes.",
      });
    }
  };

  if (token.length < 20) {
    return <LinkProblem message="Este link de recuperação está incompleto. Abra o link do e-mail de novo ou peça outro." />;
  }
  if (expired) {
    return <LinkProblem message="Este link expirou ou já foi usado. Peça um novo para criar sua senha." />;
  }

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex min-w-0 w-full flex-col gap-4">
      <FormischField of={form} path={["password"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5 min-w-0">
            <FieldLabel htmlFor="new-password" className="text-xs font-semibold text-foreground">
              Nova senha
            </FieldLabel>
            <Input
              {...field.props}
              id="new-password"
              type="password"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Digite a nova senha..."
              autoComplete="new-password"
              disabled={isResetting}
              className={inputClass}
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["confirm"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5 min-w-0">
            <FieldLabel htmlFor="confirm-password" className="text-xs font-semibold text-foreground">
              Confirmar nova senha
            </FieldLabel>
            <Input
              {...field.props}
              id="confirm-password"
              type="password"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Digite a senha de novo..."
              autoComplete="new-password"
              disabled={isResetting}
              className={inputClass}
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button type="submit" className="h-11" disabled={isResetting}>
        {isResetting ? (
          <>
            <IconLoader2 className="h-4 w-4 animate-spin" />
            <span>Salvando...</span>
          </>
        ) : (
          <>
            <span>Salvar nova senha</span>
            <IconLock className="h-4 w-4" />
          </>
        )}
      </Button>
    </Form>
  );
}
