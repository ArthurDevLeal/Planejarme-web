import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { toast } from "@/components/ui/toast";
import { useSignIn } from "@/hooks/use-auth";
import { LoginFormSchema } from "@/schemas/auth/login-form-schema";
import { ApiException } from "@/types/api";

import { usersApi } from "@/api/resources";
import { routes } from "@/api/routes";
import { isAccountConfigured, markAccountConfigured } from "@/lib/auth/account-config";
import { takeReturnTo } from "@/lib/auth/return-to";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { IconLoader2, IconLogin } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export function FormComp() {
  const { signIn, isSigningIn } = useSignIn();
  const router = useRouter();
  const searchParams = useSearchParams();

  const form = useForm({ schema: LoginFormSchema });

  const handleSubmit: SubmitHandler<typeof LoginFormSchema> = async (formData) => {
    try {
      await signIn({
        email: formData.email,
        password: formData.password,
      });

      let isConfigured = false;
      try {
        const dashboard = await usersApi.context(routes.users.context);
        isConfigured = isAccountConfigured({
          course: dashboard?.user?.course,
          institution: dashboard?.user?.institution,
          disciplinesCount: dashboard?.disciplineCount,
        });
      } catch (checkErr) {
        console.warn("Não foi possível verificar configuração da conta no login:", checkErr);
      }

      toast.add({
        type: "success",
        title: "Login realizado com sucesso!",
        description: isConfigured ? "Seja bem-vindo de volta!" : "Vamos configurar seus estudos!",
      });

      // Um link de retorno (ex.: link da turma) vale até para conta sem configuração: importar já a configura.
      const back = takeReturnTo();
      if (isConfigured) markAccountConfigured();
      if (back) {
        router.push(back);
      } else if (!isConfigured) {
        router.push("/steps/1");
      } else {
        const redirect = searchParams.get("redirect");
        router.push(redirect?.startsWith("/") && !redirect.startsWith("//") ? redirect : "/dashboard/visao-hoje");
      }
    } catch (err) {
      if (err instanceof ApiException) {
        toast.add({
          type: "error",
          title: "Não foi possível entrar",
          description: err.message,
        });
      } else {
        toast.add({
          type: "error",
          title: "Erro inesperado",
          description: "Tente novamente em instantes.",
        });
      }
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex min-w-0 w-full flex-col gap-4">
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
              disabled={isSigningIn}
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["password"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5 min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <FieldLabel htmlFor="password" className="text-sm font-medium text-foreground">
                Senha
              </FieldLabel>
              <Link
                href="/auth/forgot-password"
                className="text-xs font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              >
                Esqueci minha senha
              </Link>
            </div>
            <PasswordInput
              {...field.props}
              id="password"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Sua senha"
              autoComplete="current-password"
              disabled={isSigningIn}
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button type="submit" disabled={isSigningIn}>
        {isSigningIn ? (
          <>
            <IconLoader2 className="h-4 w-4 animate-spin" />
            <span>Entrando...</span>
          </>
        ) : (
          <>
            <span>Entrar na conta</span>
            <IconLogin className="h-4 w-4" />
          </>
        )}
      </Button>
    </Form>
  );
}
