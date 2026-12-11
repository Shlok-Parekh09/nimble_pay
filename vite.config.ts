import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createReadStream, existsSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";

const photoRoute = "/.nimble/profile-photo.png";
const profilePhoto = path.resolve(__dirname, ".wallet-profile.local/profile.png");

export default defineConfig(({ command }) => {
  const hasLocalPhoto = command === "serve" && existsSync(profilePhoto);
  return {
    plugins: [react(), tailwindcss(), {
      name: "local-wallet-profile",
      apply: "serve",
      configureServer(server) {
        if (!hasLocalPhoto) return;
        server.middlewares.use(photoRoute, (request, response, next) => {
          const local = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(request.socket.remoteAddress ?? "");
          if (!local || !["GET", "HEAD"].includes(request.method ?? "")) return next();
          response.setHeader("Content-Type", "image/png");
          response.setHeader("Cache-Control", "private, no-store");
          response.setHeader("Cross-Origin-Resource-Policy", "same-origin");
          if (request.method === "HEAD") return response.end();
          const photo = createReadStream(profilePhoto);
          photo.on("error", () => { response.statusCode = 404; response.end(); });
          photo.pipe(response);
        });
      },
    }],
    define: {
      "import.meta.env.VITE_LOCAL_WALLET_PHOTO": JSON.stringify(hasLocalPhoto ? photoRoute : ""),
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: 3000,
      fs: {
        deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.wallet-profile.local/**"],
      },
    },
  };
});
