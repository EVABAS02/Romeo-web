import { createUploadthing, type FileRouter } from "uploadthing/next";
import { requeteVientDeLAdmin } from "../../../lib/verifierAdmin";

const f = createUploadthing();

export const ourFileRouter = {
  ressourceUploader: f({
    image: { maxFileSize: "8MB", maxFileCount: 10 },
    pdf: { maxFileSize: "16MB", maxFileCount: 10 },
  })
    // Le contrôle se fait sur le serveur avec le jeton envoyé par le dashboard.
    // L'ancien test utilisait auth.currentUser, qui n'existe que dans le navigateur.
    .middleware(async ({ req }) => {
      const estAdmin = await requeteVientDeLAdmin(req);

      if (!estAdmin) {
        throw new Error("Non autorisé");
      }

      return {};
    })
    .onUploadComplete(async () => {}),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;