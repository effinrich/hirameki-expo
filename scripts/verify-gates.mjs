import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** @type {Array<[string, string[]]>} */
const COMMANDS = [
  ["bun", ["run", "lint"]],
  ["bunx", ["tsc", "--noEmit"]],
  ["node", [".agents/skills/feature-based-architecture/scripts/validate.mjs"]],
];

// ponytail: exit codes only. An agent can still forge gates.json; re-run this script to check.
export function verdictFrom(codes) {
  if (codes.length !== COMMANDS.length) return "fail";
  return codes.every((code) => code === 0) ? "pass" : "fail";
}

function tail(text) {
  return text.replace(/\s+$/, "").split("\n").slice(-30).join("\n");
}

function selfCheck() {
  if (verdictFrom([0, 0, 0]) !== "pass") throw new Error("three zeros must pass");
  if (verdictFrom([0, 1, 0]) !== "fail") throw new Error("nonzero must fail");
  if (verdictFrom([0, 0]) !== "fail") throw new Error("short run must fail");
  console.log("self-check ok");
}

if (process.argv.includes("--self-check")) {
  selfCheck();
  process.exit(0);
}

const startedAt = new Date().toISOString();
const commands = COMMANDS.map(([cmd, args]) => {
  const result = spawnSync(cmd, args, { cwd: root, encoding: "utf8", maxBuffer: 10 * 1024 * 1024 });
  const exitCode = result.status ?? 1;
  return {
    command: [cmd, ...args].join(" "),
    exitCode,
    tail: tail(`${result.stdout ?? ""}${result.stderr ?? ""}`),
    ...(result.error ? { error: result.error.message } : {}),
  };
});
const report = {
  writer: "scripts/verify-gates.mjs",
  verdict: verdictFrom(commands.map((command) => command.exitCode)),
  startedAt,
  finishedAt: new Date().toISOString(),
  commands,
};
const out = join(root, "_workspace", "gates.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
console.log(
  `gates ${report.verdict} ${commands.map((command) => command.exitCode).join(" ")} wrote _workspace/gates.json`,
);
process.exit(report.verdict === "pass" ? 0 : 1);
