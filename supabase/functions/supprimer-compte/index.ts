// Fonction serveur : supprime le compte de la personne qui l'appelle.
// L'appli seule n'a pas le droit d'effacer un compte : ici on utilise la clé
// "service role" (secrète, elle ne quitte jamais le serveur).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const entetes = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

const reponse = (corps: unknown, statut = 200) =>
  new Response(JSON.stringify(corps), { status: statut, headers: entetes });

// Toutes les adresses d'un dossier (et de ses sous-dossiers) dans un bucket
async function fichiersDuDossier(admin: ReturnType<typeof createClient>, bucket: string, dossier: string) {
  const chemins: string[] = [];
  const { data } = await admin.storage.from(bucket).list(dossier, { limit: 1000 });
  for (const f of data ?? []) {
    const chemin = `${dossier}/${f.name}`;
    if (f.id === null) chemins.push(...(await fichiersDuDossier(admin, bucket, chemin))); // sous-dossier
    else chemins.push(chemin);
  }
  return chemins;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: entetes });
  if (req.method !== "POST") return reponse({ erreur: "Méthode non autorisée" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const jeton = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");

  // 1. Qui appelle ? (on vérifie le jeton de connexion)
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: utilisateur, error: erreurJeton } = await admin.auth.getUser(jeton);
  if (erreurJeton || !utilisateur?.user) return reponse({ erreur: "Non connecté" }, 401);
  const id = utilisateur.user.id;

  // 2. Ses fichiers : photos / vidéos des capsules et photo de profil
  for (const bucket of ["capsules", "avatars"]) {
    const chemins = await fichiersDuDossier(admin, bucket, id);
    for (let i = 0; i < chemins.length; i += 100) {
      await admin.storage.from(bucket).remove(chemins.slice(i, i + 100));
    }
  }

  // 3. Le compte : le profil, les capsules, les amitiés... partent avec (on delete cascade)
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return reponse({ erreur: error.message }, 500);

  return reponse({ ok: true });
});
