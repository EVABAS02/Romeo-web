import {
  createRemoteJWKSet,
  jwtVerify,
  type JWTVerifyGetKey,
} from "jose";

// UID du compte administrateur Firebase.
const ADMIN_UID = "Xp9PJehVALcSvDZCuWA0YTUJd672";

// Clés publiques avec lesquelles Google signe les jetons de connexion Firebase.
// Le jeton est vérifié ici avec jose, car firebase-admin/auth ne se charge plus
// sur Vercel (erreur ERR_REQUIRE_ESM dans jwks-rsa).
const clesPubliquesFirebase = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

/**
 * Vérifie un jeton de connexion Firebase (signature, émetteur, projet, expiration)
 * et retourne l'UID de la personne connectée, ou null si le jeton est invalide.
 */
export async function uidDepuisJeton(
  jeton: string,
  projectId: string,
  cles: JWTVerifyGetKey = clesPubliquesFirebase
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(jeton, cles, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      algorithms: ["RS256"],
    });

    return typeof payload.sub === "string" && payload.sub ? payload.sub : null;
  } catch {
    return null;
  }
}

/**
 * Vérifie côté serveur que la requête vient de l'administrateur.
 * Le jeton est lu dans l'en-tête Authorization: Bearer <jeton>.
 */
export async function requeteVientDeLAdmin(request: Request): Promise<boolean> {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;

  if (!projectId) {
    console.error("[ADMIN_AUTH] FIREBASE_ADMIN_PROJECT_ID manquant.");
    return false;
  }

  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return false;
  }

  const uid = await uidDepuisJeton(authHeader.substring(7), projectId);

  return uid === ADMIN_UID;
}