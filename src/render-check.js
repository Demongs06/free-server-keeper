import projects from "./config.js";

const timeoutMs = 90_000;
const retryDelayMs = 12_000;
const rateLimitRetryDelayMs = 60_000;
const requestSpacingMs = 3_000;

function getRetryDelay(response) {
  const retryAfter = response.headers.get("retry-after");

  if (retryAfter) {
    const seconds = Number(retryAfter);
    const retryAt = Number.isFinite(seconds)
      ? Date.now() + seconds * 1_000
      : Date.parse(retryAfter);

    if (Number.isFinite(retryAt)) {
      return Math.min(120_000, Math.max(0, retryAt - Date.now()));
    }
  }

  return rateLimitRetryDelayMs;
}

async function checkProject(project) {
  const startedAt = Date.now();

  async function request() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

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

      const retryAfterMs =
        response.status === 429 ? getRetryDelay(response) : undefined;

      try {
        await response.body?.cancel();
      } catch {
        // The status code is already available; body cleanup failure does not change it.
      }

      return response.ok
        ? { ok: true, status: response.status }
        : { ok: false, reason: `HTTP ${response.status}`, retryAfterMs };
    } catch (error) {
      const reason =
        error.name === "AbortError"
          ? `timed out after ${timeoutMs}ms`
          : error.name === "TypeError"
            ? "network error or redirect rejected"
            : "request failed";

      return { ok: false, reason };
    } finally {
      clearTimeout(timeout);
    }
  }

  let result = await request();
  let attempts = 1;

  if (!result.ok) {
    const delayMs = result.retryAfterMs ?? retryDelayMs;
    console.warn(
      `[RETRY] ${project.name}: ${result.reason}; retrying in ${delayMs}ms`
    );
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    result = await request();
    attempts = 2;
  }

  const elapsed = Date.now() - startedAt;

  if (result.ok) {
    console.log(
      `[OK] ${project.name}: HTTP ${result.status} (${elapsed}ms; attempt ${attempts})`
    );
  } else {
    console.error(
      `[FAIL] ${project.name}: ${result.reason} after ${attempts} attempts (${elapsed}ms)`
    );
  }

  return result.ok;
}

let failed = false;

for (const [index, project] of projects.entries()) {
  if (index > 0) {
    await new Promise((resolve) => setTimeout(resolve, requestSpacingMs));
  }

  if (!(await checkProject(project))) failed = true;
}

if (failed) process.exitCode = 1;
