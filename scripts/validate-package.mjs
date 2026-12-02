import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const requiredFiles = [
  ".grok-plugin/plugin.json",
  ".mcp.json",
  "README.md",
  "LICENSE",
  "assets/icon.png",
  "certification.json"
];

for (const relativePath of requiredFiles) {
  const path = join(root, relativePath);
  assert.ok(existsSync(path), `Missing required package file: ${relativePath}`);
  assert.ok(statSync(path).size > 0, `Required package file is empty: ${relativePath}`);
}

const readJson = (relativePath) => JSON.parse(readFileSync(join(root, relativePath), "utf8"));
const plugin = readJson(".grok-plugin/plugin.json");
const mcp = readJson(".mcp.json");
const certification = readJson("certification.json");
const readme = readFileSync(join(root, "README.md"), "utf8");

assert.equal(plugin.name, certification.package.name, "Plugin name and certification package name differ");
assert.equal(plugin.version, certification.package.version, "Plugin and certification package versions differ");
assert.equal(plugin.license, "Proprietary", "Plugin license must remain Proprietary");
assert.equal(plugin.repository, "https://github.com/Chrono-Tek/chronotek-grok-plugin", "Unexpected plugin repository");

const chronotek = mcp.mcpServers?.chronotek;
assert.ok(chronotek, ".mcp.json must define the chronotek server");
assert.equal(chronotek.type, "http", "Chronotek MCP transport must remain HTTP");
assert.equal(chronotek.url, certification.oauth.resource, "MCP resource URL differs from certification evidence");
assert.equal(chronotek.oauth?.clientId, certification.oauth.clientId, "OAuth client ID differs from certification evidence");
assert.equal(chronotek.oauth?.callbackPort, certification.oauth.callbackPort, "OAuth callback port differs from certification evidence");
assert.deepEqual(chronotek.oauth?.scopes, certification.oauth.scopes, "OAuth scopes differ from certification evidence");

const forbiddenManifestKeys = ["hooks", "skills", "agents", "commands", "scripts"];
for (const key of forbiddenManifestKeys) {
  assert.ok(!(key in plugin), `Static connector manifest must not declare ${key}`);
}

const forbiddenComponentDirectories = ["hooks", "skills", "agents", "commands"];
for (const relativePath of forbiddenComponentDirectories) {
  assert.ok(!existsSync(join(root, relativePath)), `Static connector package must not include ${relativePath}/`);
}

const forbiddenSecretKeys = new Set(["clientsecret", "client_secret", "apikey", "api_key", "accesstoken", "access_token"]);
const inspectKeys = (value, location = "mcp") => {
  if (Array.isArray(value)) {
    value.forEach((item, index) => inspectKeys(item, `${location}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      assert.ok(!forbiddenSecretKeys.has(key.toLowerCase()), `Secret-bearing key is not permitted at ${location}.${key}`);
      inspectKeys(child, `${location}.${key}`);
    }
  }
};
inspectKeys(mcp);

const inventory = certification.agent.inventory;
const clientCertification = certification.validation.grokBuildClientCertification;
assert.equal(clientCertification.status, "passed", "Exact-package Grok Build certification must pass");
assert.equal(clientCertification.installedVersion, plugin.version, "Installed and packaged versions differ");
assert.equal(clientCertification.writesPerformed, false, "Certification must not perform production writes");
assert.ok(clientCertification.authenticatedProfile.effectiveTools > 0, "Effective tool inventory is missing");
assert.ok(clientCertification.authenticatedProfile.effectiveCapabilities > 0, "Effective capability inventory is missing");
assert.deepEqual(
  clientCertification.representativeReadCalls,
  ["get_connection_profile", "get_agent_context"],
  "Unexpected representative certification calls"
);
const requiredReadmeValues = [
  `Package ${certification.package.version}`,
  `MCP ${certification.agent.mcpVersion}`,
  certification.agent.capabilityCatalogVersion,
  certification.agent.semanticCatalogVersion,
  certification.agent.supervisorGuideVersion,
  certification.agent.administratorGuideVersion,
  certification.agent.commit,
  certification.agent.artifact,
  certification.tokenService.commit,
  certification.tokenService.artifact,
  `${inventory.tools} tools`,
  `${inventory.readTools} read`,
  `${inventory.writeTools} write`,
  `${inventory.capabilityBranches} capability branches`,
  `${inventory.definitions} definitions`,
  certification.oauth.clientId,
  certification.oauth.callback
];

for (const value of requiredReadmeValues) {
  assert.ok(readme.includes(value), `README is missing certified value: ${value}`);
}

const packageText = [readme, JSON.stringify(plugin), JSON.stringify(mcp), JSON.stringify(certification)].join("\n").toLowerCase();
const forbiddenFragments = [
  "mcp " + "9.2",
  "job" + "-instruction",
  "job" + "_" + "instruction",
  "get_" + "job_" + "instructions",
  "manage_" + "job_" + "instructions"
];
for (const fragment of forbiddenFragments) {
  assert.ok(!packageText.includes(fragment), `Package contains deferred capability reference: ${fragment}`);
}

const license = readFileSync(join(root, "LICENSE"));
const licenseHash = createHash("sha256").update(license).digest("hex");
assert.equal(licenseHash, "751b3a36f9bcf962b7dc0a461f60d7f2866c13ed62f6ec00cb943a37cd6834fa", "Approved proprietary license text changed");

const png = readFileSync(join(root, "assets/icon.png"));
assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], "assets/icon.png is not a valid PNG");

console.log(`Validated ${plugin.name} ${plugin.version} against MCP ${certification.agent.mcpVersion} (${inventory.tools} tools).`);
