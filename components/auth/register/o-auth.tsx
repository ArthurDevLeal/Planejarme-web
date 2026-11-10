"use client";

import type { MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { getRef } from "@/lib/referral";
import { IconBrandGithubFilled, IconBrandGoogleFilled } from "@tabler/icons-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// O cookie de indicação é do domínio do web; a API só o recebe se o código for junto no endereço.
function carryRef(event: MouseEvent<HTMLAnchorElement>) {
  const ref = getRef();
  if (ref) event.currentTarget.href = `${event.currentTarget.href.split("?")[0]}?ref=${ref}`;
}

export function oAuth() {
  return (
    <div className="grid w-full grid-cols-2 gap-3">
      <Button
        nativeButton={false}
        variant="outline"
        aria-label="Entrar com o Google"
        render={<a href={`${API_URL}/auth/oauth/google`} onClick={carryRef} />}
      >
        <IconBrandGoogleFilled />
        <span>Google</span>
      </Button>

      <Button
        nativeButton={false}
        variant="outline"
        aria-label="Entrar com o GitHub"
        render={<a href={`${API_URL}/auth/oauth/github`} onClick={carryRef} />}
      >
        <IconBrandGithubFilled />
        <span>GitHub</span>
      </Button>
    </div>
  );
}
