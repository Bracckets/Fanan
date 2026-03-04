import { build as esbuild } from "esbuild";
import { rm, readFile, writeFile, cp, mkdir } from "fs/promises";
import { resolve } from "path";
import { execSync } from "child_process";

// server deps to bundle to reduce openat(2) syscalls
// which helps cold start times
const allowlist = [
  "@google/generative-ai",
  "axios",
  "connect-pg-simple",
  "cors",
  "date-fns",
  "drizzle-orm",
  "drizzle-zod",
  "express",
  "express-rate-limit",
  "express-session",
  "jsonwebtoken",
  "memorystore",
  "multer",
  "nanoid",
  "nodemailer",
  "openai",
  "passport",
  "passport-local",
  "pg",
  "stripe",
  "uuid",
  "ws",
  "xlsx",
  "zod",
  "zod-validation-error",
];

async function buildClient() {
  await mkdir("dist/public/assets", { recursive: true });

  console.log("  processing css with tailwind...");
  execSync(
    "npx tailwindcss -i client/src/index.css -o dist/public/assets/app.css --minify",
    { stdio: "inherit" }
  );

  console.log("  bundling js with esbuild...");
  const result = await esbuild({
    entryPoints: ["client/src/main.tsx"],
    bundle: true,
    outdir: "dist/public/assets",
    format: "esm",
    splitting: true,
    platform: "browser",
    jsx: "automatic",
    minify: true,
    target: "es2020",
    alias: {
      "@": resolve("client/src"),
      "@shared": resolve("shared"),
      "@assets": resolve("attached_assets"),
    },
    plugins: [
      {
        name: "ignore-css",
        setup(build) {
          build.onLoad({ filter: /\.css$/ }, () => ({
            contents: "",
            loader: "js",
          }));
        },
      },
    ],
    loader: {
      ".png": "file",
      ".jpg": "file",
      ".jpeg": "file",
      ".gif": "file",
      ".svg": "file",
      ".webp": "file",
      ".woff": "file",
      ".woff2": "file",
      ".ttf": "file",
      ".otf": "file",
    },
    entryNames: "[name]-[hash]",
    chunkNames: "chunks/[name]-[hash]",
    assetNames: "[name]-[hash]",
    metafile: true,
    logLevel: "info",
  });

  const outputs = result.metafile.outputs;
  const mainEntry = Object.keys(outputs).find(
    (k) =>
      k.endsWith(".js") &&
      !k.includes("/chunks/") &&
      outputs[k].entryPoint !== undefined
  );
  if (!mainEntry) throw new Error("Could not find main JS entry in esbuild output");

  const jsPath = "/" + mainEntry.replace("dist/public/", "");

  console.log("  generating index.html...");
  const template = await readFile("client/index.html", "utf-8");
  const html = template.replace(
    '<script type="module" src="/src/main.tsx"></script>',
    `<link rel="stylesheet" href="/assets/app.css" />\n    <script type="module" src="${jsPath}"></script>`
  );
  await writeFile("dist/public/index.html", html);

  console.log("  copying public assets...");
  await cp("public", "dist/public", { recursive: true });
}

async function buildAll() {
  await rm("dist", { recursive: true, force: true });

  console.log("building client...");
  await buildClient();

  console.log("building server...");
  const pkg = JSON.parse(await readFile("package.json", "utf-8"));
  const allDeps = [
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {}),
  ];
  const externals = allDeps.filter((dep) => !allowlist.includes(dep));

  await esbuild({
    entryPoints: ["server/index.ts"],
    platform: "node",
    bundle: true,
    format: "cjs",
    outfile: "dist/index.cjs",
    define: {
      "process.env.NODE_ENV": '"production"',
    },
    minify: true,
    external: externals,
    logLevel: "info",
  });
}

buildAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
