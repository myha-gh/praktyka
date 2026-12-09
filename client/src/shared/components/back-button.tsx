import { Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/shared/components/ui/button";

export default function BackButton({ fallbackTo = "/projects", fallbackLabel = "До проектів" }: {
  fallbackTo?: "/projects" | "/notes";
  fallbackLabel?: string;
}) {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  if (canGoBack) {
    return (
      <Button size="sm" variant="ghost" onClick={() => router.history.back()}>
        <ArrowLeft aria-hidden="true" />
        Назад
      </Button>
    );
  }

  return (
    <Button asChild size="sm" variant="ghost">
      <Link to={fallbackTo}>
        <ArrowLeft aria-hidden="true" />
        {fallbackLabel}
      </Link>
    </Button>
  );
}
