import { classroomScopes } from "@/features/project/lib/classroom-api";
import { loadGoogleIdentity } from "@/shared/lib/google-identity";
import { queryClient } from "@/shared/lib/query-client";
import type { ClassroomToken } from "./classroom-types";
import { env } from "@/env";

const tokenKey = ["classroom-token"];
const margin = 60_000;

export class ReconnectNeeded extends Error {
  constructor(message = "Підключіть Classroom знову.") {
    super(message);
  }
}

function cachedToken(): string | null {
  const stored = queryClient.getQueryData(tokenKey) as Partial<ClassroomToken> | undefined;
  if (
    !stored ||
    typeof stored.token !== "string" ||
    typeof stored.expiresAt !== "number"
  )
    return null;
  return stored.expiresAt - margin > Date.now() ? stored.token : null;
}

export function forgetClassroomToken() {
  queryClient.removeQueries({ queryKey: tokenKey });
}

export function hasClassroomToken() {
  return cachedToken() !== null;
}

export async function classroomToken({
  interactive = false,
  email,
}: { interactive?: boolean; email?: string } = {}) {
  const saved = cachedToken();
  if (saved) return saved;
  if (!interactive) throw new ReconnectNeeded();
  const identity = await loadGoogleIdentity();
  return new Promise<string>((resolve, reject) => {
    const fail = (message: string) => reject(new ReconnectNeeded(message));
    try {
      identity
        .initTokenClient({
          client_id: env.googleClientId,
          scope: classroomScopes.join(" "),
          login_hint: email,
          prompt: "consent",
          error_callback: (error) => {
            if (error.type === "popup_failed_to_open") {
              return fail(
                "Не вдалося відкрити вікно Google. Дозвольте спливні вікна для цього сайту та спробуйте ще раз.",
              );
            }
            if (error.type === "popup_closed") {
              return fail(
                "Вікно Google закрилося до отримання відповіді. Спробуйте підключити Classroom знову.",
              );
            }
            fail(
              `Не вдалося завершити підключення до Google (${error.type}). Спробуйте ще раз.`,
            );
          },
          callback: (response) => {
            try {
              if (response.error) {
                return fail(
                  `Google відхилив підключення Classroom (${response.error}).${response.error_description ? ` ${response.error_description}` : ""}`,
                );
              }
              const hasCourses = identity.hasGrantedAllScopes(
                response,
                classroomScopes[0],
              );
              const hasCoursework =
                identity.hasGrantedAllScopes(response, classroomScopes[1]) ||
                identity.hasGrantedAllScopes(
                  response,
                  "https://www.googleapis.com/auth/classroom.student-submissions.me.readonly",
                );
              if (!hasCourses || !hasCoursework) {
                return fail(
                  "Google не надав усі потрібні дозволи. Підключіть Classroom знову та дозвольте перегляд курсів і завдань.",
                );
              }
              const lifetime = Number(response.expires_in);
              if (
                !response.access_token ||
                !Number.isFinite(lifetime) ||
                lifetime <= 0
              ) {
                return fail(
                  "Google не повернув чинний токен доступу до Classroom. Спробуйте підключитися знову.",
                );
              }
              const expiresAt = Date.now() + lifetime * 1000;
              queryClient.setQueryData(tokenKey, {
                token: response.access_token,
                expiresAt,
              } satisfies ClassroomToken);
              resolve(response.access_token);
            } catch {
              fail(
                "Не вдалося обробити відповідь Google. Оновіть сторінку та підключіть Classroom знову.",
              );
            }
          },
        })
        .requestAccessToken();
    } catch {
      fail(
        "Не вдалося почати підключення до Google. Оновіть сторінку та спробуйте ще раз.",
      );
    }
  });
}
