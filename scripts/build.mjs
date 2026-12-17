import { spawnSync } from "node:child_process";

const result = spawnSync(
  process.execPath,
  ["./node_modules/next/dist/bin/next", "build", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: { ...process.env, NODE_USE_SYSTEM_CA: "1" },
  }
);

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
