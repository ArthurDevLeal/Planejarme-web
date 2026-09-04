import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { LoginFormSchema } from "@/schemas/loginFormSchema";

import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { IconLogin } from "@tabler/icons-react";

export function FormComp() {
  const form = useForm({ schema: LoginFormSchema });

  const handleSubmit: SubmitHandler<typeof LoginFormSchema> = () => {
    toast.add({
      title: "Login realizado com sucesso!",
      description: "Seja bem-vindo de volta!",
    });
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className="flex min-w-60 w-full  flex-col gap-4">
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
              className="h-11 rounded-2xl border-none text-xs placeholder:text-muted-foreground focus-visible:ring-1 font-medium"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["password"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5 min-w-105">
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
              className="h-11 rounded-2xl border-none text-xs placeholder:text-muted-foreground focus-visible:ring-1 font-medium"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button type="submit" className="h-11">
        <span>Entrar na conta</span>
        <IconLogin className="h-4 w-4" />
      </Button>
    </Form>
  );
}
