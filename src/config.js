const raw = process.env.PROJECTS_JSON;

if (!raw) {
  throw new Error("Missing PROJECTS_JSON environment variable.");
}

let projects;
try {
  projects = JSON.parse(raw);
} catch {
  throw new Error("PROJECTS_JSON must contain valid JSON.");
}

if (!Array.isArray(projects) || projects.length === 0) {
  throw new Error("PROJECTS_JSON must be a non-empty JSON array.");
}

const names = new Set();

for (const [index, project] of projects.entries()) {
  if (!project || typeof project !== "object" || Array.isArray(project)) {
    throw new Error(`Project at index ${index} must be an object.`);
  }
  if (typeof project.name !== "string" || !project.name.trim()) {
    throw new Error(`Project at index ${index} needs a name.`);
  }
  if (names.has(project.name.trim())) {
    throw new Error(`Duplicate project name: "${project.name}".`);
  }
  names.add(project.name.trim());

  let url;
  try {
    url = new URL(project.renderUrl);
  } catch {
    throw new Error(`Invalid Render URL for project "${project.name}".`);
  }
  if (url.protocol !== "https:") {
    throw new Error(`Render URL for "${project.name}" must use HTTPS.`);
  }
  if (url.username || url.password) {
    throw new Error(`Do not put credentials in the Render URL for "${project.name}".`);
  }
}

export default projects;
