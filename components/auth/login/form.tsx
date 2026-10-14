import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useSignIn } from "@/hooks/use-auth";
import { LoginFormSchema } from "@/schemas/auth/login-form-schema";
import { ApiException } from "@/types/api";

import { usersApi } from "@/api/resources";
import { isAccountConfigured, markAccountConfigured } from "@/lib/auth/account-config";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { IconLoader2, IconLogin } from "@tabler/icons-react";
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
        const dashboard = await usersApi.dashboard("me");
        isConfigured = isAccountConfigured({
          course: dashboard?.user?.course,
          institution: dashboard?.user?.institution,
          disciplinesCount: dashboard?.disciplines?.length,
        });
      } catch (checkErr) {
        console.warn("Não foi possível verificar configuração da conta no login:", checkErr);
      }

      toast.add({
        type: "success",
        title: "Login realizado com sucesso!",
        description: isConfigured ? "Seja bem-vindo de volta!" : "Vamos configurar seus estudos!",
      });

      if (!isConfigured) {
        router.push("/steps/1");
      } else {
        markAccountConfigured();
        router.push("/dashboard/visao-hoje");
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
              disabled={isSigningIn}
              className="h-11 rounded-2xl border-none text-xs placeholder:text-muted-foreground focus-visible:ring-1 font-medium"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["password"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5 min-w-0">
            <FieldLabel htmlFor="password" className="text-xs font-semibold text-foreground">
              Senha
            </FieldLabel>
            <Input
              {...field.props}
              id="password"
              type="password"
              value={field.input ?? ""}
              aria-invalid={field.errors !== null}
              placeholder="Digite sua senha aqui..."
              autoComplete="current-password"
              disabled={isSigningIn}
              className="h-11 rounded-2xl border-none text-xs placeholder:text-muted-foreground focus-visible:ring-1 font-medium"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button type="submit" className="h-11" disabled={isSigningIn}>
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
