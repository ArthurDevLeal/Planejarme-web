import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { IconBellRingingFilled, IconLibraryPlusFilled } from "@tabler/icons-react";

interface DashboardHeaderProps {
  userName: string;
  message: string;
  avatarUrl?: string;
}

export function DashboardHeader({ userName, message, avatarUrl }: DashboardHeaderProps) {
  return (
    <div className="flex justify-between items-center px-8 py-6 rounded-3xl bg-card">
      <div className="flex flex-col">
        <h2 className="text-2xl font-medium">
          Olá <span className="text-primary">{userName}</span>, bem vindo de volta!
        </h2>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>

      <div className="flex gap-2">
        <Button size="lg" className="h-12">
          <IconLibraryPlusFilled /> Novo registro
        </Button>
        <Button size="icon-lg" className="size-12">
          <IconBellRingingFilled />
        </Button>
        <Avatar className="size-12">
          <AvatarImage src={avatarUrl} />
          <AvatarFallback>{userName.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}