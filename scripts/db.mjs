import { spawnSync } from "node:child_process";
import path from "node:path";

const action = process.argv[2] || "status";
const root = process.cwd();
const pgCtl = path.join(root, ".postgres", "pgsql", "bin", "pg_ctl.exe");
const dataDir = path.join(root, ".postgres", "data");
const logFile = path.join(root, ".postgres", "postgres.log");

function runPgCtl(args) {
  return spawnSync(pgCtl, args, {
    stdio: "inherit",
    windowsHide: true,
  });
}

if (action === "start") {
  const check = spawnSync(pgCtl, ["-D", dataDir, "status"], {
    stdio: "ignore",
    windowsHide: true,
  });
  if (check.status === 0) {
    console.log("PostgreSQL ya está corriendo en 127.0.0.1:5432.");
    process.exit(0);
  }
  const res = runPgCtl(["-D", dataDir, "-l", logFile, "-o", "-p 5432", "start"]);
  process.exit(res.status ?? 1);
} else if (action === "stop") {
  const res = runPgCtl(["-D", dataDir, "stop"]);
  process.exit(res.status ?? 1);
} else if (action === "status") {
  const res = runPgCtl(["-D", dataDir, "status"]);
  process.exit(res.status ?? 1);
} else {
  console.error("Uso: node scripts/db.mjs <start|stop|status>");
  process.exit(1);
}
