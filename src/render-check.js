import projects from "./config.js";

const timeoutMs = 90_000;

async function checkProject(project) {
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

    try {
      await response.body?.cancel();
    } catch {
      // The status code is already recorded; a body cleanup failure does not change it.
    }

    return response.ok;
  } catch (error) {
    const reason =
      error.name === "AbortError"
        ? `timed out after ${timeoutMs}ms`
        : error.name === "TypeError"
          ? "network error or redirect rejected"
          : "request failed";

    console.error(`[FAIL] ${project.name}: ${reason}`);
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

const results = await Promise.all(projects.map(checkProject));

if (results.some((ok) => !ok)) process.exitCode = 1;
