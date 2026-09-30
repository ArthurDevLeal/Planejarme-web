import { Dashboard } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { IconLinkFilled } from "@tabler/icons-react";

const resources = [
  { title: "Grupo WhatsApp", subject: "Algoritmos" },
  { title: "Pasta de slides", subject: "Algoritmos" },
  { title: "Sala de aula virtual", subject: "Algoritmos" },
];

export function ResourceLinks() {
  return (
    <div className="flex flex-wrap gap-5">
      {resources.map((resource) => (
        <Dashboard.Card key={resource.title}>
          <Dashboard.Card.Header>
            <Dashboard.Card.Title>{resource.title}</Dashboard.Card.Title>
            <Dashboard.Card.Description>{resource.subject}</Dashboard.Card.Description>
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
