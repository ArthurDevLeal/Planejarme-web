import type { AsyncCardProps } from "../../card-state";
import { ResourceSkeleton } from "../../skeletons/files";
import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconLinkFilled } from "@tabler/icons-react";

const resources = [
  { title: "Grupo WhatsApp", subject: "Algoritmos" },
  { title: "Pasta de slides", subject: "Algoritmos" },
  { title: "Sala de aula virtual", subject: "Algoritmos" },
];

export function ResourceLinks(state: AsyncCardProps) {
  return (
    <div className="card-grid gap-5">
      {resources.map((resource) => (
        <Dashboard.Card
          key={resource.title}
          {...state}
          requestKey="resources"
          skeleton={<ResourceSkeleton {...resource} />}
        >
          <Dashboard.Card.Header>
            <Dashboard.Card.Title>{resource.title}</Dashboard.Card.Title>
            <Dashboard.Card.Description>
              {resource.subject}
            </Dashboard.Card.Description>
          </Dashboard.Card.Header>
          <Dashboard.Card.Content>
            <Button size="sm" className="w-full">
              Abrir link <IconLinkFilled />
            </Button>
          </Dashboard.Card.Content>
        </Dashboard.Card>
      ))}
    </div>
  );
}
