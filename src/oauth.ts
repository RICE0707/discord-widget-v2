import type { Config } from "./config.ts";

// Widgets v2 identity syncing requires the user to grant these scopes once
// so the application's bot token is later allowed to write their profile.
const WIDGET_SCOPES = "openid sdk.social_layer";

export function buildAuthorizeUrl(config: Pick<Config, "appId" | "redirectUri">): string {
  const params = new URLSearchParams({
    client_id: config.appId,
    response_type: "token",
    redirect_uri: config.redirectUri,
    scope: WIDGET_SCOPES,
  });
  return `https://discord.com/oauth2/authorize?${params}`;
}
