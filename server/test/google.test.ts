import { afterEach, describe, expect, it, vi } from "vitest"
import { createGoogle } from "../src/lib/google.ts"

afterEach(() => vi.unstubAllGlobals())

describe("Google access token verification", () => {
  it("verifies an account without a configured client ID", async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json({ sub: "google-user", aud: "oauth-client", scope: "openid email" }))
      .mockResolvedValueOnce(Response.json({ sub: "google-user", email: "user@example.com", email_verified: true }))
    vi.stubGlobal("fetch", fetch)

    await expect(createGoogle().verifyAccessToken("access-token")).resolves.toEqual({
      subject: "google-user",
      email: "user@example.com",
      emailVerified: true,
      name: "user@example.com",
      picture: null,
      scopes: ["openid", "email"],
    })
    expect(fetch).toHaveBeenLastCalledWith("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: "Bearer access-token" },
    })
  })

  it("rejects a token Google reports as invalid", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(new Response(null, { status: 400 }))
    vi.stubGlobal("fetch", fetch)

    await expect(createGoogle().verifyAccessToken("invalid-token")).resolves.toBeNull()
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it("rejects a profile belonging to a different token subject", async () => {
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(Response.json({ sub: "google-user" }))
      .mockResolvedValueOnce(Response.json({ sub: "another-user", email: "user@example.com", email_verified: true })))

    await expect(createGoogle().verifyAccessToken("access-token")).resolves.toBeNull()
  })
})
