import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Children } from "@/types/children";
import { IconBellRingingFilled } from "@tabler/icons-react";
import { Button } from "../ui/button";

interface DashboardHeaderProps {
  userName?: string;
  message?: string;
  headerTitle?: string;
  Actions?: Children;
}

export function DashboardHeader({ userName, message, Actions, headerTitle }: DashboardHeaderProps) {
  const avatarUrl = "https://github.com/shadcn.png";

  return (
    <div className="flex justify-between items-center px-8 py-6 rounded-3xl bg-card">
      <div className="flex flex-col">
        {userName && (
          <h2 className="text-2xl font-semibold">
            Olá <span className="text-primary">{userName}</span>, bem vindo de volta!
          </h2>
        )}
        {headerTitle && <h2 className="text-2xl font-semibold">{headerTitle}</h2>}
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>

      <div className="flex gap-2">
        {Actions}
        <Button size="icon-lg" className="size-12">
          <IconBellRingingFilled />
        </Button>
        <Avatar className="size-12">
          <AvatarImage src={avatarUrl} />
          <AvatarFallback>{userName?.slice(0, 2).toUpperCase() || "NULL"}</AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
