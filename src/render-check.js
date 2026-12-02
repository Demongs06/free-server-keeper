import projects from "./config.js";

const timeoutMs = 12_000;
let failed = false;

for (const project of projects) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = Date.now();

  try {
    const response = await fetch(project.renderUrl, {
      method: "GET",
      signal: controller.signal,
      headers: {
        "user-agent": "free-server-keeper/1.0",
        accept: "application/json"
      },
      redirect: "error"
    });

    const elapsed = Date.now() - startedAt;
    console.log(
      `[${response.ok ? "OK" : "FAIL"}] ${project.name}: HTTP ${response.status} (${elapsed}ms)`
    );

    if (!response.ok) failed = true;

    try {
      await response.body?.cancel();
    } catch {
      // The status code is already recorded; a body cleanup failure does not change it.
    }
  } catch (error) {
    failed = true;
    const reason =
      error.name === "AbortError"
        ? `timed out after ${timeoutMs}ms`
        : error.name === "TypeError"
          ? "network error or redirect rejected"
          : "request failed";

    console.error(`[FAIL] ${project.name}: ${reason}`);
  } finally {
    clearTimeout(timeout);
  }
}

if (failed) process.exitCode = 1;
