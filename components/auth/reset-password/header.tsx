export function Header() {
  return (
    <div className="flex flex-col">
      <h2 className="text-3xl font-bold tracking-tight text-foreground">
        Crie uma nova senha.
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Use pelo menos 6 caracteres. Depois é só entrar com a senha nova.
      </p>
    </div>
  );
}
