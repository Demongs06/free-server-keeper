import test from "node:test";
import assert from "node:assert/strict";

process.env.PROJECTS_JSON = JSON.stringify([
  { name: "API", renderUrl: "https://example-service.onrender.com/api/health" }
]);
const { parseProjects } = await import("../src/config.js");

const valid = JSON.stringify([
  {
    name: " API ",
    renderUrl: "https://example-service.onrender.com/api/health"
  }
]);

test("accepts and normalizes valid Render health URLs", () => {
  const projects = parseProjects(valid);
  assert.equal(projects[0].name, "API");
  assert.equal(
    projects[0].renderUrl,
    "https://example-service.onrender.com/api/health"
  );
});

test("rejects missing or malformed configuration", () => {
  assert.throws(() => parseProjects(""), /Missing PROJECTS_JSON/);
  assert.throws(() => parseProjects("{"), /valid JSON/);
  assert.throws(() => parseProjects("[]"), /non-empty JSON array/);
});

test("rejects invalid project entries and duplicate names", () => {
  assert.throws(() => parseProjects(JSON.stringify([null])), /must be an object/);
  assert.throws(
    () => parseProjects(JSON.stringify([{ name: " ", renderUrl: "https://a.onrender.com" }])),
    /needs a name/
  );
  assert.throws(
    () => parseProjects(JSON.stringify([
      { name: "API", renderUrl: "https://a.onrender.com" },
      { name: " API ", renderUrl: "https://b.onrender.com" }
    ])),
    /Duplicate project name/
  );
});

test("rejects non-Render hosts and unsafe URL components", () => {
  for (const renderUrl of [
    "http://api.onrender.com/health",
    "https://example.com/health",
    "https://onrender.com/health",
    "https://api.onrender.com.evil.example/health",
    "https://user:pass@api.onrender.com/health",
    "https://api.onrender.com:8443/health",
    "https://api.onrender.com/health?token=secret",
    "https://api.onrender.com/health#fragment"
  ]) {
    assert.throws(
      () => parseProjects(JSON.stringify([{ name: "API", renderUrl }])),
      /must be an HTTPS onrender.com URL/
    );
  }
});
