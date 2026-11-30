# Free Server Keeper

A small Node.js + GitHub Actions monitor for multiple Render services and MongoDB Atlas databases.

## What it does

- Sends an HTTPS GET request to each configured Render health URL every 10 minutes.
- Runs a MongoDB `ping` command against each configured Atlas connection once per day.
- Supports manual runs from the Actions tab.
- Keeps connection strings in GitHub Actions Secrets, not in the repository.

## Configure projects

Open **Settings → Secrets and variables → Actions → New repository secret**.

Create a secret named `PROJECTS_JSON`. Its value must be a JSON array. Example (replace all example values):

```json
[
  {
    "name": "Project One",
    "renderUrl": "https://your-service.onrender.com/health",
    "mongodbUri": "mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/?retryWrites=true&w=majority"
  },
  {
    "name": "Project Two",
    "renderUrl": "https://another-service.onrender.com/health"
  },
  {
    "name": "Project Three",
    "mongodbUri": "mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/?retryWrites=true&w=majority"
  }
]
```

Each project can have a Render URL, a MongoDB URI, or both. Add future projects by adding another object to this array. Do not commit real URLs containing credentials or database connection strings.

### Render URL guidance

Use a lightweight, unauthenticated health endpoint that returns a successful HTTP status (2xx or 3xx). Prefer a dedicated `/health` endpoint that does not expose environment variables, database details, or other sensitive information. If your backend has no health endpoint, its public base URL can be used only if it safely responds to GET requests.

### MongoDB Atlas guidance

GitHub-hosted runner outbound IP addresses change, so a fixed-IP allowlist is not practical on standard hosted runners. Do not open Atlas to `0.0.0.0/0) without understanding the security implications. We should choose the safest practical network access option before adding database connection strings.

Use a dedicated database user with the minimum permissions needed. Never use an application admin account if a restricted account is available.

## Run manually

Open **Actions**, choose **Render keep-alive** or **MongoDB Atlas activity check**, then select **Run workflow**.

## Important limitations

- GitHub scheduled workflows are best-effort and can start late. They are not an uptime guarantee.
- A 10-minute Render ping is intended to stay inside the usual 15-minute idle window, but scheduling delays can still occur.
- A daily MongoDB ping provides connection activity, but cannot guarantee Atlas will never pause or that a free-tier service will always be available.
- GitHub Actions usage and public-repository policies can change. Check your account's current usage limits.
- A successful HTTP response proves only that the configured endpoint responded; it does not prove every application feature works.
