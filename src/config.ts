export interface Config {
  appId: string;
  userId: string;
  botToken: string;
  redirectUri: string;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export function getConfig(): Config {
  return {
    appId: requireEnv("DISCORD_APP_ID"),
    userId: requireEnv("DISCORD_USER_ID"),
    botToken: requireEnv("DISCORD_BOT_TOKEN"),
    redirectUri: process.env.DISCORD_REDIRECT_URI ?? "https://discord.com",
  };
}
