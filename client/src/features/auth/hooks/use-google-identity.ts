import { useEffect, useState } from "react";
import { loadGoogleIdentity } from "@/features/auth/lib/google-auth";

export function useGoogleIdentity() {
  const [identity, setIdentity] = useState(
    () => window.google?.accounts?.oauth2,
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (identity) return;
    let active = true;
    loadGoogleIdentity().then(
      (oauth) => active && setIdentity(oauth),
      () => active && setError("Не вдалося завантажити вхід через Google."),
    );
    return () => {
      active = false;
    };
  }, [identity]);

  return { identity, error };
}
