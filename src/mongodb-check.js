import { MongoClient } from "mongodb";
import projects from "./config.js";

let failed = false;

for (const project of projects) {
  if (!project.mongodbUri) continue;

  const client = new MongoClient(project.mongodbUri, {
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
    appName: "free-server-keeper"
  });

  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log(`[OK] ${project.name}: MongoDB ping successful`);
  } catch (error) {
    failed = true;
    console.error(`[FAIL] ${project.name}: MongoDB check failed (${error.name})`);
  } finally {
    await client.close().catch(() => {});
  }
}

if (failed) process.exitCode = 1;
