import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSyncRequest, textField, numberField, imageField, type WidgetProfile } from "../src/widget.ts";
import { buildAuthorizeUrl } from "../src/oauth.ts";

test("field builders produce the shapes Discord expects", () => {
  assert.deepEqual(textField("a", "b"), { type: 1, name: "a", value: "b" });
  assert.deepEqual(numberField("a", 1), { type: 2, name: "a", value: 1 });
  assert.deepEqual(imageField("a", "https://x"), { type: 3, name: "a", value: { url: "https://x" } });
});

test("buildSyncRequest targets the identities profile endpoint with bot auth", () => {
  const profile: WidgetProfile = { username: "u", data: { dynamic: [] } };
  const { url, init } = buildSyncRequest(profile, {
    appId: "APP",
    userId: "USER",
    botToken: "TOKEN",
    redirectUri: "https://discord.com",
  });

  assert.equal(url, "https://discord.com/api/v9/applications/APP/users/USER/identities/0/profile");
  assert.equal(init.method, "PATCH");
  assert.equal((init.headers as Record<string, string>).Authorization, "Bot TOKEN");
  assert.equal(init.body, JSON.stringify(profile));
});

test("buildAuthorizeUrl requests the widget scopes", () => {
  const url = buildAuthorizeUrl({ appId: "APP", redirectUri: "https://discord.com" });
  const parsed = new URL(url);

  assert.equal(parsed.searchParams.get("client_id"), "APP");
  assert.equal(parsed.searchParams.get("response_type"), "token");
  assert.equal(parsed.searchParams.get("scope"), "openid sdk.social_layer");
});
