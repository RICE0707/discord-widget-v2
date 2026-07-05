import { getConfig } from "../src/config.ts";
import { syncProfile, textField, numberField, imageField, type WidgetProfile } from "../src/widget.ts";

// Shows how to build a payload in code instead of hand-writing JSON,
// e.g. after fetching real data from your own game/service API.
const profile: WidgetProfile = {
  username: "example_user",
  data: {
    dynamic: [
      textField("full_name", "Chloe Cinders"),
      textField("title", "Widget Enjoyer"),
      numberField("points", 1234),
      imageField("icon", "https://example.com/avatar.png"),
    ],
  },
};

await syncProfile(profile, getConfig());
console.log("Synced example profile.");
