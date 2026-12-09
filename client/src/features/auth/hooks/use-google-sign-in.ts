import { api } from "@/shared/lib/server-api";
import { queryClient } from "@/shared/lib/query-client";
import { sessionQuery } from "@/shared/lib/data-queries";
import { useState } from "react";
import { useGoogleIdentity } from "./use-google-identity";
import {
  signInScopes,
} from "@/features/auth/lib/google-auth";
import { env } from "@/env";

export function useGoogleSingIn() {
  const { identity } = useGoogleIdentity();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const signIn = async () => {
    setError("");
    setLoading(true);
    try {
      await new Promise<void>(
        (
          res: () => void,
          rej: (error?: unknown) => void,
        ) => {
          if (!identity) throw new Error("Google auth error");

          identity
            .initTokenClient({
              client_id: env.googleClientId,
              scope: signInScopes.join(" "),
              error_callback: () => rej(),
              callback: async (response) => {
                if (response.error) return rej();
                try {
                  await api.auth.signIn.mutate({ accessToken: response.access_token });
                  await queryClient.invalidateQueries({ queryKey: sessionQuery.queryKey }, { throwOnError: true });
                  res();
                } catch (error) {
                  rej(error);
                }
              },
            })
            .requestAccessToken();
        },
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : typeof error === "string" ? error : "Не вдалося увійти через Google.");
    } finally {
      setLoading(false);
    }
  };
  return { loading, error, identity, signIn };
}
