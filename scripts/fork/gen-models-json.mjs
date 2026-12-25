#!/usr/bin/env node
// Fork-owned. Regenerates ~/.feynman/agent/models.json with the custom provider
// this fork relies on. It replaces the whole file, after backing up any existing one.
//
//   node scripts/fork/gen-models-json.mjs
//
// The file only *references* the key ($B200_TOKEN). The key itself is never written to disk.
import { writeFileSync, existsSync, mkdirSync, chmodSync, copyFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname } from "node:path";

const OUT = join(homedir(), ".feynman/agent/models.json");

// The B200 box is the default provider. Its /v1/models reports no context window, so this
// entry is written out by hand. It mirrors the one in ~/.pi/agent/models.json; fields left
// out (thinking off, text only, zero cost) use Pi's defaults.
const B200_PROVIDER = {
	api: "openai-completions",
	baseUrl: "https://b200-1.trailopeners.com/v1",
	apiKey: "$B200_TOKEN",
	models: [{ id: "mistral-5-nano", name: "Mistral 5 Nano (B200)", contextWindow: 524288 }],
};

if (existsSync(OUT)) {
	copyFileSync(OUT, `${OUT}.bak`);
	console.error(`backed up existing models.json -> ${OUT}.bak`);
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${JSON.stringify({ providers: { b200: B200_PROVIDER } }, null, 2)}\n`, "utf8");
chmodSync(OUT, 0o600); // keep user-only
console.error(`wrote ${OUT} (b200: ${B200_PROVIDER.models.length} model)`);
console.error("verify with: feynman model list");
