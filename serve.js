import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const dir = process.argv[2] === "private" ? "offline" : "dist";
const mime = {
  "practice.html": "text/html",
  "index.html": "text/html",
  "manifest.webmanifest": "application/manifest+json",
  "icon.svg": "image/svg+xml",
  "sw.js": "text/javascript",
};
for (const n of "一二三")
  mime["papers/C语言程序设计模拟" + n + "_参考答案与解析.pdf"] =
    "application/pdf";
createServer(async (req, res) => {
  try {
    const file =
      decodeURIComponent(req.url.split("?")[0].slice(1)) || "index.html";
    if (!Object.hasOwn(mime, file)) throw Error();
    const data = await readFile(dir + "/" + file);
    res
      .writeHead(200, {
        "Content-Type": mime[file] + "; charset=utf-8",
        "Cache-Control": "no-cache",
      })
      .end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(dir === "dist" ? 4173 : 4174, "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + (dir === "dist" ? 4173 : 4174)),
);
