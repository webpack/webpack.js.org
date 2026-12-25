import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import redirects from "../config/redirects.mjs";
import flattenContentTree from "../utilities/flatten-content-tree.mjs";

const dist = path.resolve("dist");
const { default: render } = await import(
  pathToFileURL(path.join(dist, ".server/render.cjs"))
);
const contentTree = JSON.parse(fs.readFileSync("./src/_content.json", "utf8"));

const paths = new Set([
  ...flattenContentTree(contentTree),
  "/app-shell",
  "/404.html",
]);

// Different URLs can resolve to the same file written by RedirectWebpackPlugin.
const redirectFiles = new Set(
  Object.keys(redirects).map((from) => path.join(dist, from, "index.html")),
);

for (const url of paths) {
  const filename = path.join(
    dist,
    url,
    /\.html?$/i.test(url) ? "" : "index.html",
  );
  if (redirectFiles.has(filename)) continue;

  try {
    const html = render({ path: url });
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    fs.writeFileSync(filename, html);
  } catch (error) {
    throw new Error(`Failed to generate ${url}`, { cause: error });
  }
}
