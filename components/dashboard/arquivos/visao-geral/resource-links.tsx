"use client";

import type { AsyncCardProps } from "../../card-state";
import { ResourceSkeleton } from "../../skeletons/files";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconLinkFilled } from "@tabler/icons-react";
import { useArquivosContext } from "./context";

export function ResourceLinks(state: AsyncCardProps) {
  const { filteredResourceLinks, downloadMaterial } = useArquivosContext();

  if (filteredResourceLinks.length === 0) {
    return null;
  }

  const displayLinks = filteredResourceLinks.map((r) => ({
    id: r.id,
    title: r.title,
    subject: r.discipline?.name ?? "Geral",
    url: r.url,
    material: r,
  }));

  return (
    <div className="card-grid gap-5">
      {displayLinks.map((resource) => (
        <Dashboard.Card
          key={resource.id}
          {...state}
          requestKey="resources"
          skeleton={<ResourceSkeleton title={resource.title} subject={resource.subject} />}
        >
          <Dashboard.Card.Header>
            <Dashboard.Card.Title className="truncate" title={resource.title}>
              {resource.title}
            </Dashboard.Card.Title>
            <Dashboard.Card.Description>
              {resource.subject}
            </Dashboard.Card.Description>
          </Dashboard.Card.Header>
          <Dashboard.Card.Content>
            <Button
              size="sm"
              className="w-full"
              onClick={() => {
                if (resource.material) {
                  downloadMaterial(resource.material);
                } else if (resource.url) {
                  window.open(resource.url, "_blank");
                }
              }}
            >
              Abrir link <IconLinkFilled className="size-3.5 ml-1" />
            </Button>
          </Dashboard.Card.Content>
        </Dashboard.Card>
      ))}
    </div>
  );
}
