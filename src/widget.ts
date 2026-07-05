import type { Config } from "./config.ts";

export type DynamicField =
  | { type: 1; name: string; value: string }
  | { type: 2; name: string; value: number }
  | { type: 3; name: string; value: { url: string } };

export interface WidgetProfile {
  username: string;
  data: { dynamic: DynamicField[] };
}

export const textField = (name: string, value: string): DynamicField => ({ type: 1, name, value });
export const numberField = (name: string, value: number): DynamicField => ({ type: 2, name, value });
export const imageField = (name: string, url: string): DynamicField => ({ type: 3, name, value: { url } });

// Discord's identities endpoint requires a User-Agent, per their API docs.
const USER_AGENT = "DiscordBot (https://github.com/discord/discord-api-docs, 1.0.0)";

export function buildSyncRequest(profile: WidgetProfile, config: Config): { url: string; init: RequestInit } {
  return {
    url: `https://discord.com/api/v9/applications/${config.appId}/users/${config.userId}/identities/0/profile`,
    init: {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bot ${config.botToken}`,
        "User-Agent": USER_AGENT,
      },
      body: JSON.stringify(profile),
    },
  };
}

export async function syncProfile(profile: WidgetProfile, config: Config): Promise<void> {
  const { url, init } = buildSyncRequest(profile, config);
  const res = await fetch(url, init);
  if (!res.ok) {
    throw new Error(`Discord API error (${res.status}): ${await res.text()}`);
  }
}
