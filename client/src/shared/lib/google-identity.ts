type TokenResponse = {
  error?: string;
  error_description?: string;
  scope?: string;
  access_token: string;
  expires_in: string | number;
};

type GoogleOAuth = {
  initTokenClient(config: {
    client_id: string;
    scope: string;
    login_hint?: string;
    prompt?: string;
    callback: (response: TokenResponse) => void;
    error_callback: (error: { type: string }) => void;
  }): { requestAccessToken: (override?: { prompt?: string }) => void };
  hasGrantedAllScopes(response: TokenResponse, ...scopes: string[]): boolean;
};

declare global {
  interface Window {
    google?: { accounts?: { oauth2?: GoogleOAuth } };
  }
}



let loading: Promise<GoogleOAuth> | undefined;

export function loadGoogleIdentity(): Promise<GoogleOAuth> {
  const ready = window.google?.accounts?.oauth2;
  if (ready) return Promise.resolve(ready);
  loading ??= new Promise<GoogleOAuth>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => {
      const oauth = window.google?.accounts?.oauth2;
      if (oauth) resolve(oauth);
      else reject(new Error("Google Identity Services unavailable"));
    };
    script.onerror = () =>
      reject(new Error("Google Identity Services failed to load"));
    document.head.append(script);
  }).catch((error: unknown) => {
    loading = undefined;
    throw error;
  });
  return loading;
}
