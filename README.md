# Free Server Keeper

A small Node.js + GitHub Actions monitor for multiple Render services. Each service's health endpoint should verify its connected database when database health matters.

## What it does

- Sends an HTTPS GET request to each configured Render health URL every 10 minutes.
- Supports manual runs from the Actions tab.
- Keeps project URLs in the GitHub Actions `PROJECTS_JSON` secret, not in this public repository.
- Checks the Render process and, where implemented, MongoDB through a health endpoint running inside Render.
- Runs a daily repository-activity check and creates an empty commit only when the latest commit is at least 45 days old.

## Configure projects

Open **Settings → Secrets and variables → Actions → New repository secret**.

Create a secret named `PROJECTS_JSON`. Its value must be a non-empty JSON array:

```json
[
  {
    "name": "Project Management System",
    "renderUrl": "https://your-service.onrender.com/api/health"
  }
]
```

Each URL must use HTTPS and a hostname under `onrender.com`. URLs containing credentials, custom ports, query strings, or fragments are rejected. Redirects are rejected so a configured Render URL cannot silently send the runner to another host.

Do not put credentials, tokens, or private data in URLs. Keep the real `PROJECTS_JSON` value in GitHub Actions Secrets.

## Database health

For a service using MongoDB Atlas, make its health endpoint perform a lightweight database ping from the Render server. This keeps Atlas credentials on Render and avoids allowing GitHub Actions' changing outbound IP addresses in Atlas Network Access.

A health endpoint should return HTTP 200 only when the API and required database checks succeed, and a non-2xx status when they do not. Do not return connection strings, credentials, stack traces, or other sensitive details.

## Run and test

- Open **Actions → Render keep-alive → Run workflow** to run health checks manually.
- The Render workflow runs `npm test` before checking services.
- Run tests locally with Node.js 20 or newer: `npm test`.
- No third-party npm packages are required.

## Security notes

- The Render workflow has read-only repository permissions and does not persist its checkout token.
- The repository-activity workflow has write permission only because it must push its scheduled empty commit.
- GitHub Actions versions are monitored monthly by Dependabot.
- The health checker accepts only Render-hosted HTTPS URLs and rejects redirects.

## Limitations

- GitHub scheduled workflows are best-effort and can start late or be skipped. They are not an uptime guarantee.
- A 10-minute Render ping is intended to stay inside the usual 15-minute idle window, but scheduling delays can still occur.
- A successful health check confirms only the checks implemented by that endpoint; it does not prove every application feature works.
- The repository-activity commit is a best-effort safeguard against scheduled-workflow inactivity. GitHub does not document a guarantee that bot-generated commits reset the inactivity timer.
- Render can restart services, and database availability, account limits, and platform policies remain outside this bot's control.
