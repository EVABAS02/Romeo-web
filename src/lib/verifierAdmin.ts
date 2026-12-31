import { adminAuth } from "./firebaseAdmin";

// UID du compte administrateur Firebase (le même que dans send-reply).
const ADMIN_UID = "Xp9PJehVALcSvDZCuWA0YTUJd672";

/**
 * Vérifie côté serveur que la requête vient de l'administrateur.
 * Le jeton Firebase est lu dans l'en-tête Authorization: Bearer <jeton>.
 */
export async function requeteVientDeLAdmin(request: Request): Promise<boolean> {
  if (!adminAuth) {
    console.error("[ADMIN_AUTH] Firebase Admin Auth indisponible.");
    return false;
  }

  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return false;
  }

  try {
    // true = refuse aussi les jetons révoqués
    const decodedToken = await adminAuth.verifyIdToken(
      authHeader.substring(7),
      true
    );

    return decodedToken.uid === ADMIN_UID;
  } catch {
    return false;
  }
}