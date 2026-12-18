// Runs the Next.js CLI with --openssl-legacy-provider, which Next 10 (webpack 4) needs on Node 17+.
// Adapted from superbaeshop-new/scripts/next-build.js; works the same on Windows, macOS and Linux.
const { spawnSync } = require("child_process");
const path = require("path");

const nextBin = path.join(__dirname, "..", "node_modules", "next", "dist", "bin", "next");
const flag = "--openssl-legacy-provider";
const existing = process.env.NODE_OPTIONS || "";
const nodeOptions = existing.includes(flag) ? existing : `${existing} ${flag}`.trim();

const result = spawnSync(process.execPath, [nextBin, ...process.argv.slice(2)], {
    stdio: "inherit",
    env: { ...process.env, NODE_OPTIONS: nodeOptions },
});

process.exit(result.status === null ? 1 : result.status);
