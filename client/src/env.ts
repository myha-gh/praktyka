import * as z from "zod";

const ENV = z.object({
  googleClientId: z.string(),
  apiUrl: z.string().default("/api/trpc"),
});

export const env = ENV.parse({
  googleClientId: import.meta.env.VITE_GOOGLE_CLASSROOM_CLIENT_ID,
  apiUrl: import.meta.env.VITE_API_URL,
});
