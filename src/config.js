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

if (!Array.isArray(projects)) {
  throw new Error("PROJECTS_JSON must be a JSON array.");
}

for (const [index, project] of projects.entries()) {
  if (!project || typeof project !== "object" || Array.isArray(project)) {
    throw new Error(`Project at index ${index} must be an object.`);
  }
  if (typeof project.name !== "string" || !project.name.trim()) {
    throw new Error(`Project at index ${index} needs a name.`);
  }
  if (project.renderUrl !== undefined) {
    let url;
    try {
      url = new URL(project.renderUrl);
    } catch {
      throw new Error(`Invalid Render URL for project "${project.name}".`);
    }
    if (url.protocol !== "https:") {
      throw new Error(`Render URL for "${project.name}" must use HTTPS.`);
    }
  }
  if (project.mongodbUri !== undefined && typeof project.mongodbUri !== "string") {
    throw new Error(`MongoDB URI for "${project.name}" must be a string.`);
  }
  if (!project.renderUrl && !project.mongodbUri) {
    throw new Error(`Project "${project.name}" needs renderUrl, mongodbUri, or both.`);
  }
}

export default projects;
