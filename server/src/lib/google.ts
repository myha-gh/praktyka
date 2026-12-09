
export type GoogleAccount = {
  subject: string
  email: string
  emailVerified: boolean
  name: string
  picture: string | null
  scopes: string[]
}

export type Google = {
  verifyAccessToken(accessToken: string): Promise<GoogleAccount | null>
}

export class GoogleError extends Error {}

export function createGoogle(): Google {
  async function call<T>(accessToken: string, url: string): Promise<T | null> {
    const response = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } })
    if (response.status === 404) return null
    if (!response.ok) throw new GoogleError(`Google responded ${response.status} for ${new URL(url).pathname}`)
    return (await response.json()) as T
  }

  return {
    async verifyAccessToken(accessToken) {
      const info = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
      )
      if (!info.ok) return null
      const token = (await info.json()) as Record<string, string | undefined>
      const profile = await call<Record<string, unknown>>(
        accessToken,
        "https://openidconnect.googleapis.com/v1/userinfo",
      )
      if (!profile || typeof profile.sub !== "string" || typeof profile.email !== "string") return null
      if (profile.sub !== token.sub) return null
      const name = typeof profile.name === "string" && profile.name.trim() ? profile.name.trim() : profile.email
      return {
        subject: profile.sub,
        email: profile.email,
        emailVerified: profile.email_verified === true,
        name,
        picture: typeof profile.picture === "string" ? profile.picture : null,
        scopes: (token.scope ?? "").split(" ").filter(Boolean),
      }
    },
  }
}
