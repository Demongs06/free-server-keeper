import projects from "./config.js";

const timeoutMs = 90_000;
const retryDelayMs = 12_000;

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

      try {
        await response.body?.cancel();
      } catch {
        // The status code is already available; body cleanup failure does not change it.
      }

      return response.ok
        ? { ok: true, status: response.status }
        : { ok: false, reason: `HTTP ${response.status}` };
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
    console.warn(
      `[RETRY] ${project.name}: ${result.reason}; retrying in ${retryDelayMs}ms`
    );
    await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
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

const results = await Promise.all(projects.map(checkProject));

if (results.some((ok) => !ok)) process.exitCode = 1;
