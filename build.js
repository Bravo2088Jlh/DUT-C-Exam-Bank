import fs from "node:fs";
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { validateBank } from "./src/core.js";
const read = (x) => fs.readFileSync(x, "utf8");
const personal = process.argv[2] === "private";
const bank = validateBank(
  JSON.parse(read(personal ? "private/question-bank.json" : "demo.json")),
);
const dir = personal ? "offline" : "dist";
fs.mkdirSync(dir, { recursive: true });
const write = (n, s) => fs.writeFileSync(dir + "/" + n, s);
const js = (
  await build({
    entryPoints: ["src/app.tsx"],
    bundle: true,
    minify: true,
    write: false,
    define: {
      BANK: JSON.stringify(bank),
      "process.env.NODE_ENV": '"production"',
    },
  })
).outputFiles[0].text;
const icon =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="#2563eb"/><text x="13" y="77" font-family="Arial" font-size="76" font-weight="bold" fill="white">C.</text></svg>';
const html =
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#2563eb"><title>C Exam Studio · C 语言刷题</title><link rel="icon" href="data:image/svg+xml,' +
  encodeURIComponent(icon) +
  '">' +
  (personal ? "" : '<link rel="manifest" href="./manifest.webmanifest">') +
  "<style>" +
  read("src/style.css") +
  '</style><div id="root"></div><script>' +
  js.replaceAll(/<\/script/gi, "<\\/script") +
  "</script></html>";
write("index.html", html);
if (!personal) {
  write("icon.svg", icon);
  write(
    "manifest.webmanifest",
    JSON.stringify({
      name: "C Exam Studio",
      short_name: "C Exam",
      start_url: "./",
      display: "standalone",
      theme_color: "#2563eb",
      background_color: "#f5f7fb",
      icons: [{ src: "./icon.svg", sizes: "any", type: "image/svg+xml" }],
    }),
  );
  const rev = createHash("sha256").update(html).digest("hex").slice(0, 12);
  write(
    "sw.js",
    `const prefix='ces-'+self.registration.scope,version=prefix+'${rev}'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon.svg'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(version).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))}`,
  );
}
console.log(dir, bank.questions.length, html.length);
