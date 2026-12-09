import H1 from "@/shared/components/typography/h1";
import P from "@/shared/components/typography/p";
import { Button } from "@/shared/components/ui/button";
import { useGoogleSingIn } from "../hooks/use-google-sign-in";
import { useEffect } from "react";
import { toast } from "sonner";

export default function SignIn() {
  const { loading, error, identity, signIn } = useGoogleSingIn();

  useEffect(() => {
    toast.error(error);
  }, [error]);

  return (
    <section
      className="grid gap-4 w-full max-w-105 mx-auto pt-[18vh] pb-35 [&_.page-title]:mb-0!"
      aria-labelledby="sign-in-title"
    >
      <H1 id="sign-in-title">Вхід</H1>
      <P variant="muted">
        Увійдіть через Google-акаунт, щоб працювати з проектами, завданнями й
        розкладом.
      </P>
      <Button
        type="button"
        className="justify-self-start"
        onClick={signIn}
        disabled={!identity || loading}
      >
        {loading ? "Вхід…" : "Увійти через Google"}
      </Button>
    </section>
  );
}
