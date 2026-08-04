import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const dataPath = path.join(rootDir, "data.js");
const appPath = path.join(rootDir, "app.js");

export function loadApp() {
  delete require.cache[require.resolve(dataPath)];
  delete require.cache[require.resolve(appPath)];
  const { recipes } = require(dataPath);
  globalThis.recipes = recipes;
  return { app: require(appPath), recipes };
}
