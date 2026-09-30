import { Button } from "@/components/ui/button";
import { IconBrandGithub, IconBrandGoogle } from "@tabler/icons-react";

export function oAuth() {
  return (
    <div className="flex w-full flex-col gap-2.5">
      <Button type="button" variant={"outline"} className={"h-11"}>
        <span>Entrar com o Google</span>
        <IconBrandGoogle fill="text-foreground" className="h-4 w-4" />
      </Button>

      <Button type="button" variant={"outline"} className={"h-11"}>
        <span>Entrar com o Github</span>
        <IconBrandGithub className="h-4 w-4" />
      </Button>
    </div>
  );
}
