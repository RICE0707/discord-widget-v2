import { readFile } from "node:fs/promises";
import { getConfig } from "./config.ts";
import { buildAuthorizeUrl } from "./oauth.ts";
import { syncProfile, type WidgetProfile } from "./widget.ts";

const [command, arg] = process.argv.slice(2);
const config = getConfig();

switch (command) {
  case "authorize":
    console.log("Open this URL once in your browser to authorize the widget scopes:");
    console.log(buildAuthorizeUrl(config));
    break;

  case "sync": {
    if (!arg) throw new Error("Usage: npm run sync -- <profile.json>");
    const profile: WidgetProfile = JSON.parse(await readFile(arg, "utf-8"));
    await syncProfile(profile, config);
    console.log("Widget profile synced.");
    break;
  }

  default:
    console.log("Usage: npm run authorize | npm run sync -- <profile.json>");
}
