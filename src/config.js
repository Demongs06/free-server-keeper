export function parseProjects(raw) {
  if (typeof raw !== "string" || !raw.trim()) {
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

    const name = project.name.trim();
    if (names.has(name)) {
      throw new Error(`Duplicate project name: "${name}".`);
    }
    names.add(name);

    if (typeof project.renderUrl !== "string") {
      throw new Error(`Invalid Render URL for project "${name}".`);
    }

    let url;
    try {
      url = new URL(project.renderUrl);
    } catch {
      throw new Error(`Invalid Render URL for project "${name}".`);
    }

    if (
      url.protocol !== "https:" ||
      !url.hostname.endsWith(".onrender.com") ||
      url.port ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      throw new Error(
        `Render URL for "${name}" must be an HTTPS onrender.com URL without credentials, a custom port, query, or fragment.`
      );
    }

    project.name = name;
    project.renderUrl = url.href;
  }

  return projects;
}

const projects = parseProjects(process.env.PROJECTS_JSON);
export default projects;
