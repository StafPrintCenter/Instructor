import { CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AccessSectionData } from "./types";

export function AccessSectionCard({ section }: { section: AccessSectionData }) {
  const Icon = section.icon;

  return (
    <Card className="border-border/70">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-display text-lg">
          <Icon className="size-5 text-primary" />
          {section.title}
        </CardTitle>
        <CardDescription>{section.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {section.items.map((item) => (
          <div
            key={item.label}
            className="flex items-start gap-3 rounded-lg border border-border/70 p-3"
          >
            {item.allowed ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            )}
            <span className="min-w-0 flex-1 text-sm">{item.label}</span>
            <span
              className={
                item.allowed
                  ? "shrink-0 text-xs font-medium text-emerald-700"
                  : "shrink-0 text-xs font-medium text-muted-foreground"
              }
            >
              {item.allowed ? "Autorisé" : "Non autorisé"}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
