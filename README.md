# Free Server Keeper

A small Node.js + GitHub Actions monitor for multiple Render services. Each service's health endpoint should also verify its connected database when database health matters.

## What it does

- Sends an HTTPS GET request to each configured Render health URL every 10 minutes.
- Supports manual runs from the Actions tab.
- Keeps project URLs in GitHub Actions Secrets rather than committing them to this public repository.
- Can check both the Render process and MongoDB through one health endpoint running inside Render. This avoids exposing MongoDB credentials or opening Atlas network access to GitHub-hosted runners.

## Configure projects

Open **Settings → Secrets and variables → Actions → New repository secret**.

Create a secret named `PROJECTS_JSON`. Its value must be a non-empty JSON array. Example:

```json
[
  {
    "name": "Project Management System",
    "renderUrl": "https://your-service.onrender.com/api/health"
  },
  {
    "name": "Another Project",
    "renderUrl": "https://another-service.onrender.com/health"
  }
]
```

Add future projects by adding another object to this array. Each URL must be HTTPS and should return a successful 2xx response. Do not put credentials or tokens in URLs.

## Database health

For a service using MongoDB Atlas, make its health endpoint perform a lightweight database ping from the Render server. This keeps Atlas credentials on Render and avoids allowing GitHub Actions' changing outbound IP addresses in Atlas Network Access.

The Project Management System backend uses `/api/health`. It now returns HTTP 200 only when both the API and its MongoDB connection respond, and HTTP 503 when the database check fails. The response does not expose connection details or credentials.

## Run manually

Open **Actions → Render keep-alive → Run workflow**.

## Important limitations

- GitHub scheduled workflows are best-effort and can start late. They are not an uptime guarantee.
- A 10-minute Render ping is intended to stay inside the usual 15-minute idle window, but scheduling delays can still occur.
- A successful health check confirms only the checks implemented by that endpoint; it does not prove every application feature works.
- GitHub Actions usage and public-repository policies can change. Check your account's current usage limits.
