import { fork } from "node:child_process";
import { createRequire } from "node:module";
import { once } from "node:events";

// Optional local settings (MONGODB_URI, JWT_SECRET); .env files are git-ignored.
for (const file of [".env.local", ".env"]) { try { process.loadEnvFile(file); } catch {} }

const require = createRequire(import.meta.url);
const port = process.env.PORT || "3030";
const url = "http://127.0.0.1:" + port;
let api, web;

async function probe(address, matches) {
  try {
    const response = await fetch(address, {signal: AbortSignal.timeout(12000)});
    if (matches(response.status, await response.text())) return true;
  } catch (error) {
    if (error.cause?.code === "ECONNREFUSED") return false;
  }
  throw new Error("Could not verify 7 Generation at " + address + ". Check the existing service before restarting.");
}

async function start() {
  const apiReady = await probe("http://127.0.0.1:8081/tree/my",
    (status, body) => status === 401 && body.includes("not have token"));
  const webReady = await probe(url, (status, body) => status === 200 && body.includes("7 Generation") && body.includes('id="meadow"'));
  if (!apiReady) {
    api = fork("./server/server.js", [], {env:{...process.env, API_PORT:"8081"}});
    api.once("exit", code => {
      if (code) process.exitCode = code;
      web?.kill();
    });
    await Promise.race([
      once(api,"message"),
      once(api,"exit").then(() => { throw new Error("7 Generation API stopped during startup."); })
    ]);
  } else {
    console.log("Using the running 7 Generation API and database.");
  }
  if (webReady) {
    console.log("7 Generation is running at http://localhost:" + port);
    return;
  }
  web = fork(require.resolve("next/dist/bin/next"), [
    process.argv[2], "-H", "127.0.0.1", "-p", port, ...process.argv.slice(3)
  ]);
  web.once("exit", code => {
    if (code) process.exitCode = code;
    api?.kill();
  });
}

for (const sig of ["SIGINT","SIGTERM"]) process.once(sig, () => {
  web?.kill();
  api?.kill();
});
start().catch(error => {
  console.error(error.message);
  api?.kill();
  process.exitCode = 1;
});
