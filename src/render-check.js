import projects from "./config.js";

const timeoutMs = 15_000;
let failed = false;

for (const project of projects) {
  if (!project.renderUrl) continue;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = Date.now();

  try {
    const response = await fetch(project.renderUrl, {
      method: "GET",
      signal: controller.signal,
      headers: { "user-agent": "free-server-keeper/1.0" },
      redirect: "follow"
    });
    const elapsed = Date.now() - startedAt;
    console.log(`[${response.ok ? "OK" : "FAIL"}] ${project.name}: HTTP ${response.status} (${elapsed}ms)`);
    if (!response.ok) failed = true;
    await response.body?.cancel();
  } catch (error) {
    failed = true;
    console.error(`[FAIL] ${project.name}: ${error.name === "AbortError" ? "request timed out" : error.message}`);
  } finally {
    clearTimeout(timeout);
  }
}

if (failed) process.exitCode = 1;
