import { type Express } from "express";
import { createServer as createViteServer, createLogger } from "vite";
import { type Server } from "http";
import viteConfig from "../vite.config";
import fs from "fs";
import path from "path";
import { nanoid } from "nanoid";
import { storage } from "./storage";

const viteLogger = createLogger();

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function setupVite(server: Server, app: Express) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server, path: "/vite-hmr" },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      },
    },
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);

  app.use("/{*path}", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html",
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`,
      );

      // For profile pages, inject user-specific meta tags for crawlers
      const profileMatch = url.match(/^\/([a-zA-Z0-9_]{3,20})(?:\?.*)?$/);
      const isApiOrAsset = url.startsWith("/api") || url.startsWith("/assets") || url.includes(".");
      if (profileMatch && !isApiOrAsset) {
        const handle = profileMatch[1];
        try {
          const user = await storage.getUserByUsername(handle);
          if (user) {
            const SITE_URL = "https://fanan.replit.app";
            const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || handle;
            const desc = user.bio
              ? user.bio
              : user.isArtist
                ? `Commission custom artwork from ${name} on Fanan.`
                : `View ${name}'s art collection on Fanan.`;
            const image = user.profileImageUrl || `${SITE_URL}/favicon.png`;
            const pageUrl = `${SITE_URL}/${handle}`;
            const title = `${name} (@${handle}) — Fanan | فنان`;

            template = template
              .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
              .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${escapeHtml(desc)}"`)
              .replace(/<meta property="og:title" content="[^"]*"/, `<meta property="og:title" content="${escapeHtml(title)}"`)
              .replace(/<meta property="og:description" content="[^"]*"/, `<meta property="og:description" content="${escapeHtml(desc)}"`)
              .replace(/<meta property="og:image" content="[^"]*"/, `<meta property="og:image" content="${escapeHtml(image)}"`)
              .replace(/<meta property="og:type" content="[^"]*"/, `<meta property="og:type" content="profile"`)
              .replace(/<meta name="twitter:title" content="[^"]*"/, `<meta name="twitter:title" content="${escapeHtml(title)}"`)
              .replace(/<meta name="twitter:description" content="[^"]*"/, `<meta name="twitter:description" content="${escapeHtml(desc)}"`)
              .replace(/<meta name="twitter:image" content="[^"]*"/, `<meta name="twitter:image" content="${escapeHtml(image)}"`)
              + `<!-- og:url injected -->`;

            if (!template.includes(`og:url`)) {
              template = template.replace("</head>", `  <meta property="og:url" content="${escapeHtml(pageUrl)}" />\n</head>`);
            }
          }
        } catch {
          // silently fall through to default template
        }
      }

      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}
