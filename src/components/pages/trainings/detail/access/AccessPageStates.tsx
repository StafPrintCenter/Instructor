import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function AccessLoadingState() {
  return (
    <>
      <div className="h-28 animate-pulse rounded-xl bg-muted" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    </>
  );
}

export function AccessErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <p className="text-sm text-destructive">{message}</p>
        <Button variant="outline" onClick={onRetry}>
          Réessayer
        </Button>
      </CardContent>
    </Card>
  );
}

export function AccessNotFoundState() {
  return (
    <Card>
      <CardContent className="p-6 text-sm text-muted-foreground">
        Cette formation est introuvable ou n'est plus accessible.
      </CardContent>
    </Card>
  );
}
