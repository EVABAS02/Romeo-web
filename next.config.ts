import type { NextConfig } from "next";

// 'unsafe-eval' n'est utile qu'en développement (rechargement à chaud).
const scriptSrc =
  process.env.NODE_ENV === "development"
    ? "script-src 'self' 'unsafe-eval' 'unsafe-inline'"
    : "script-src 'self' 'unsafe-inline'";

const contentSecurityPolicy = [
  "default-src 'self'",
  scriptSrc,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: images.unsplash.com uploadthing.com *.uploadthing.com *.ufs.sh utfs.io *.googleusercontent.com *.firebasestorage.app",
  // Firebase côté navigateur et envoi des fichiers vers UploadThing.
  // api.brevo.com est retiré : Brevo n'est appelé que depuis le serveur.
  "connect-src 'self' *.firebaseio.com *.googleapis.com identitytoolkit.googleapis.com uploadthing.com *.uploadthing.com *.ufs.sh",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.uploadthing.com",
      },
      {
        protocol: "https",
        hostname: "uploadthing.com",
      },
      {
        protocol: "https",
        hostname: "*.ufs.sh",
      },
      {
        protocol: "https",
        hostname: "*.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "*.firebasestorage.app",
      },
    ],
  },
  // Ajout des en-têtes de sécurité (Content-Security-Policy)
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
        ],
      },
    ];
  },
};

export default nextConfig;