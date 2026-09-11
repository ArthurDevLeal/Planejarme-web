import { Logo } from "../ui/logo";

interface HeaderProps {
  title?: string;
  description?: string;
}
export default function Header({ title, description }: HeaderProps) {
  return (
    <div className="flex flex-col">
      <Logo size={"xs"} variant="compact" />
      <h1 className="font-semibold text-4xl">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
