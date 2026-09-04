import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { FormSchema } from "@/schemas/registerFormSchema";
import { Form, Field as FormischField, SubmitHandler, useForm } from "@formisch/react";
import { IconDoorExit } from "@tabler/icons-react";

export function FormComp() {
  const form = useForm({ schema: FormSchema });

  const handleSubmit: SubmitHandler<typeof FormSchema> = () => {
    toast.add({
      title: "Conta criada com sucesso!",
      description: "Sua conta foi criada com sucesso!",
    });
  };
  return (
    <Form of={form} onSubmit={handleSubmit} className="flex w-full flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <FormischField of={form} path={["fullName"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="fullName" className="text-xs font-semibold text-foreground">
                Nome completo
              </FieldLabel>
              <Input
                {...field.props}
                id="fullName"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Digite seu nome aqui..."
                autoComplete="name"
                className="h-11 rounded-2xl border-none px-3.5 text-xs placeholder:text-muted-foreground focus-visible:ring-1  font-medium"
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["number"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
              <FieldLabel htmlFor="number" className="text-xs font-semibold text-foreground">
                Telefone
              </FieldLabel>
              <Input
                {...field.props}
                id="number"
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                placeholder="Digite seu telefone aqui..."
                autoComplete="tel"
                className="h-11 rounded-2xl border-none px-3.5 text-xs placeholder:text-muted-foreground focus-visible:ring-1 font-medium"
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </div>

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
              className="h-11 rounded-2xl border-none px-3.5 text-xs placeholder:text-muted-foreground focus-visible:ring-1  font-medium"
            />
            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <FormischField of={form} path={["password"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null} className="flex flex-col gap-1.5">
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
              autoComplete="new-password"
              className="h-11 rounded-2xl border-none px-3.5 text-xs placeholder:text-muted-foreground focus-visible:ring-1  font-medium"
            />

            <div className="mt-1 flex h-1 w-full gap-1 overflow-hidden rounded-full">
              <div className="flex-1 bg-input" />
              <div className="flex-1 bg-input" />
              <div className="flex-1 bg-input" />
              <div className="flex-1 bg-input" />
            </div>

            {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
          </Field>
        )}
      </FormischField>

      <Button type="submit" className={"h-11"}>
        <span>Criar conta</span>
        <IconDoorExit className="h-4 w-4" />
      </Button>
    </Form>
  );
}
