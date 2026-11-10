import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Só o que é público e tem conteúdo próprio; o painel exige login.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/auth/register`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/auth/login`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/termos`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/privacidade`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
