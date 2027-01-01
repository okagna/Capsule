import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { MODE_TEST, DELAI_TEST } from '../config';

// =====================================================================
// Toutes les données de l'appli viennent d'ici (plus aucune fausse donnée).
// Un "contexte" React : n'importe quel écran peut écrire
//   const { amis, mesCapsules, creerCapsule } = useDonnees();
// sans qu'on doive tout faire passer de composant en composant.
// =====================================================================

const BUCKET = 'capsules';
const IMAGE_PAR_DEFAUT = 'https://picsum.photos/seed/coucher/400/400';
const HEURE = 60 * 60 * 1000;
const JOUR = 24 * HEURE;

const Contexte = createContext(null);

export function useDonnees() {
  const valeur = useContext(Contexte);
  if (!valeur) throw new Error('useDonnees doit être utilisé dans <DonneesProvider>');
  return valeur;
}

// ---------------------------------------------------------------------
// Petites fonctions de conversion base → appli
// ---------------------------------------------------------------------

// 'photo' en base, 'image' dans l'appli (c'est le nom utilisé par expo-image-picker)
const typeAppli = (type) => (type === 'photo' ? 'image' : type);
const typeBase = (type) => (type === 'image' ? 'photo' : type);

// Retrouve l'étiquette de durée ("48 h", "7 j"...) à partir des deux dates
function etiquetteDuree(creation, ouverture) {
  const ecart = ouverture - creation;
  const durees = [
    ['48 h', 48 * HEURE],
    ['7 j', 7 * JOUR],
    ['1 mois', 30 * JOUR],
    ['6 mois', 182 * JOUR],
    ['1 an', 365 * JOUR],
  ];
  let meilleure = durees[0];
  for (const d of durees) {
    if (Math.abs(d[1] - ecart) < Math.abs(meilleure[1] - ecart)) meilleure = d;
  }
  return meilleure[0];
}

// Les fichiers du bucket sont privés : on demande des URL signées (valables 1 h)
async function urlsSignees(chemins) {
  const uniques = [...new Set(chemins.filter((c) => c && !c.startsWith('http')))];
  if (uniques.length === 0) return {};
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(uniques, 3600);
  if (error) {
    console.warn('URL signées :', error.message);
    return {};
  }
  const resultat = {};
  data.forEach((d) => {
    if (d.signedUrl) resultat[d.path] = d.signedUrl;
  });
  return resultat;
}

// Envoie une photo / vidéo du téléphone dans le dossier de l'utilisateur
async function envoyerFichier(moiId, asset) {
  const estVideo = asset.type === 'video';
  const extension = (asset.uri.split('.').pop() || (estVideo ? 'mp4' : 'jpg')).toLowerCase().split('?')[0];
  const chemin = `${moiId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
  const contenu = await fetch(asset.uri).then((r) => r.arrayBuffer());

  const { error } = await supabase.storage.from(BUCKET).upload(chemin, contenu, {
    contentType: asset.mimeType || (estVideo ? 'video/mp4' : 'image/jpeg'),
  });
  if (error) throw new Error('Envoi du fichier impossible : ' + error.message);
  return chemin;
}

// ---------------------------------------------------------------------
// Le fournisseur de données
// ---------------------------------------------------------------------

export function DonneesProvider({ moi, children }) {
  const [amis, setAmis] = useState([]); // [{ id, nom, photo }]
  const [demandesRecues, setDemandesRecues] = useState([]); // [{ amitieId, id, nom, photo }]
  const [demandesEnvoyees, setDemandesEnvoyees] = useState([]); // [id de profil]
  const [mesCapsules, setMesCapsules] = useState([]);
  const [capsulesAmis, setCapsulesAmis] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [lettres, setLettres] = useState({}); // toutes les lettres que je peux voir, par id (pour les fils)
  const [lettresLues, setLettresLues] = useState([]); // ids des lettres reçues déjà lues (gardés sur le téléphone)

  // Au démarrage : on relit la liste des lettres lues
  const CLE_LUES = 'lettresLues-' + (moi?.id || '');
  useEffect(() => {
    if (!moi?.id) return;
    AsyncStorage.getItem(CLE_LUES)
      .then((t) => setLettresLues(t ? JSON.parse(t) : []))
      .catch(() => {});
  }, [moi?.id]);

  // Lettres de mes amis que j'ai masquées (en supprimant une conversation), gardées sur le téléphone
  const [lettresMasquees, setLettresMasquees] = useState([]);
  const CLE_MASQUEES = 'lettresMasquees-' + (moi?.id || '');
  useEffect(() => {
    if (!moi?.id) return;
    AsyncStorage.getItem(CLE_MASQUEES)
      .then((t) => setLettresMasquees(t ? JSON.parse(t) : []))
      .catch(() => {});
  }, [moi?.id]);

  // Marque une lettre reçue comme lue
  const marquerLue = (id) => {
    setLettresLues((avant) => {
      if (avant.includes(id)) return avant;
      const apres = [...avant, id];
      AsyncStorage.setItem(CLE_LUES, JSON.stringify(apres)).catch(() => {});
      return apres;
    });
  };
  const [chargement, setChargement] = useState(true);

  // Recharge tout depuis la base
  const recharger = useCallback(async () => {
    if (!moi?.id) return;

    // 1. Amitiés (acceptées + demandes), avec le profil des deux côtés
    const { data: liens, error: erreurAmis } = await supabase
      .from('amities')
      .select(
        'id, statut, demandeur_id, ami_id, demandeur:profils!amities_demandeur_id_fkey(id, pseudo, photo), ami:profils!amities_ami_id_fkey(id, pseudo, photo)'
      );
    if (erreurAmis) console.warn('Amitiés :', erreurAmis.message);

    const listeAmis = [];
    const recues = [];
    const envoyees = [];
    (liens || []).forEach((l) => {
      const autre = l.demandeur_id === moi.id ? l.ami : l.demandeur;
      if (!autre) return;
      const personne = { id: autre.id, nom: autre.pseudo, photo: autre.photo };
      if (l.statut === 'acceptee') listeAmis.push(personne);
      else if (l.ami_id === moi.id) recues.push({ amitieId: l.id, ...personne });
      else envoyees.push(autre.id);
    });
    listeAmis.sort((a, b) => a.nom.localeCompare(b.nom));
    const idsAmis = listeAmis.map((a) => a.id);

    // 2. Mes capsules + celles de mes amis (hors groupes)
    const { data: lignes, error: erreurCapsules } = await supabase
      .from('capsules')
      .select(
        'id, auteur_id, type, media_url, texte, titre, visibilite, sujet_id, cree_le, ouverture, repond_a, destinataires(profil_id), auteur:profils!capsules_auteur_id_fkey(pseudo, photo)'
      )
      .in('auteur_id', [moi.id, ...idsAmis])
      .is('sujet_id', null)
      .order('ouverture', { ascending: true });
    if (erreurCapsules) console.warn('Capsules :', erreurCapsules.message);

    // 3. Mes groupes, leurs membres, leurs sujets et qui a déjà répondu
    const { data: lignesGroupes, error: erreurGroupes } = await supabase
      .from('groupes')
      .select('id, nom, image, createur_id, membres_groupe(profil_id), sujets(id, question, revelation, cree_le, capsules(auteur_id))')
      .order('cree_le', { ascending: false });
    if (erreurGroupes) console.warn('Groupes :', erreurGroupes.message);

    // 4. Les URL des photos (capsules + images de groupes) en une seule fois
    const urls = await urlsSignees([
      ...(lignes || []).filter((c) => c.type === 'photo').map((c) => c.media_url),
      ...(lignesGroupes || []).map((g) => g.image),
    ]);

    // Date d'écriture de chaque capsule, pour afficher « En réponse à la lettre du… »
    const dateEcriture = {};
    (lignes || []).forEach((c) => {
      dateEcriture[c.id] = new Date(c.cree_le).getTime();
    });

    // Mise en forme : mes capsules
    const miennes = (lignes || [])
      .filter((c) => c.auteur_id === moi.id)
      .map((c) => {
        const creation = new Date(c.cree_le).getTime();
        const ouverture = new Date(c.ouverture).getTime();
        const destinataires = (c.destinataires || []).map((d) => d.profil_id);
        return {
          id: c.id,
          duree: etiquetteDuree(creation, ouverture),
          creation,
          ouverture,
          repondA: c.repond_a, // id de la lettre à laquelle je réponds (ou null)
          reponseA: c.repond_a ? dateEcriture[c.repond_a] || null : null, // date de cette lettre
          chemin: c.media_url, // le fichier dans le stockage (pour le supprimer)
          media: {
            type: typeAppli(c.type),
            uri: urls[c.media_url] || null,
            texte: c.texte,
            titre: c.titre,
            visibilite: c.type === 'lettre' ? undefined : c.visibilite,
            destinataires,
            pour: destinataires.length === 0 ? 'Moi' : destinataires.length === 1 ? 'Un ami' : 'Plusieurs',
          },
        };
      })
      .sort((a, b) => b.creation - a.creation); // la plus récente d'abord

    // Mise en forme : les capsules de mes amis
    const deMesAmis = (lignes || [])
      .filter((c) => c.auteur_id !== moi.id)
      .map((c) => ({
        id: c.id,
        auteurId: c.auteur_id,
        nom: c.auteur?.pseudo || '?',
        photo: c.auteur?.photo || null,
        miniature: (c.type === 'photo' && urls[c.media_url]) || IMAGE_PAR_DEFAUT,
        media: { type: typeAppli(c.type), texte: c.texte, titre: c.titre },
        creation: new Date(c.cree_le).getTime(),
        ouverture: new Date(c.ouverture).getTime(),
        // Je ne vois que MA ligne dans destinataires : s'il y en a une, la capsule m'est adressée
        pourMoi: (c.destinataires || []).length > 0,
        repondA: c.repond_a,
        reponseA: c.repond_a ? dateEcriture[c.repond_a] || null : null,
      }));

    // Mise en forme : les groupes
    const maintenant = Date.now();
    const mesGroupes = (lignesGroupes || []).map((g) => {
      const sujets = (g.sujets || [])
        .map((s) => {
          const auteurs = [...new Set((s.capsules || []).map((c) => c.auteur_id))];
          return {
            id: s.id,
            question: s.question,
            revelation: new Date(s.revelation).getTime(),
            creation: new Date(s.cree_le).getTime(),
            deposees: auteurs.length,
            jaiDepose: auteurs.includes(moi.id),
          };
        })
        .sort((a, b) => b.creation - a.creation);
      return {
        id: g.id,
        nom: g.nom,
        image: g.image ? urls[g.image] || null : null,
        createurId: g.createur_id,
        membres: (g.membres_groupe || []).map((m) => m.profil_id),
        sujet: sujets.find((s) => s.revelation > maintenant) || null, // le sujet en cours
        historique: sujets.filter((s) => s.revelation <= maintenant),
      };
    });

    // Toutes les lettres (les miennes + celles de mes amis), pour reconstruire les fils
    const toutesLettres = {};
    (lignes || [])
      .filter((c) => c.type === 'lettre')
      .forEach((c) => {
        const deMoi = c.auteur_id === moi.id;
        toutesLettres[c.id] = {
          id: c.id,
          auteurId: c.auteur_id,
          nom: deMoi ? null : c.auteur?.pseudo || '?', // null = c'est moi
          creation: new Date(c.cree_le).getTime(),
          ouverture: new Date(c.ouverture).getTime(),
          repondA: c.repond_a,
          pourMoi: !deMoi && (c.destinataires || []).length > 0,
          reponseA: c.repond_a ? dateEcriture[c.repond_a] || null : null,
          media: { type: 'lettre', texte: c.texte, titre: c.titre },
        };
      });

    setLettres(toutesLettres);
    setAmis(listeAmis);
    setDemandesRecues(recues);
    setDemandesEnvoyees(envoyees);
    setMesCapsules(miennes);
    setCapsulesAmis(deMesAmis);
    setGroupes(mesGroupes);
    setChargement(false);
  }, [moi?.id]);

  // Au démarrage, puis toutes les 60 secondes (pour voir les nouveautés des amis)
  useEffect(() => {
    recharger();
    const minuteur = setInterval(recharger, 60 * 1000);
    return () => clearInterval(minuteur);
  }, [recharger]);

  // -------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------

  // Ajoute une capsule. media = la photo / vidéo choisie, ou { type: 'lettre', texte, destinataires }
  // sujet (facultatif) = le sujet de groupe auquel elle répond
  // repondA (facultatif) = l'id de la lettre reçue à laquelle on répond
  const creerCapsule = async ({ ouverture, media, sujet, repondA }) => {
    const estLettre = media.type === 'lettre';
    const chemin = estLettre ? null : await envoyerFichier(moi.id, media);

    const { data, error } = await supabase
      .from('capsules')
      .insert({
        auteur_id: moi.id,
        type: typeBase(media.type),
        media_url: chemin,
        texte: estLettre ? media.texte : null,
        titre: estLettre && media.titre && media.titre.trim() ? media.titre.trim() : null,
        visibilite: media.visibilite || 'Mes abonnés',
        sujet_id: sujet ? sujet.id : null,
        repond_a: repondA || null,
        ouverture: new Date(ouverture).toISOString(),
      })
      .select('id')
      .single();
    if (error) throw new Error(error.message);

    const destinataires = media.destinataires || [];
    if (destinataires.length > 0) {
      const { error: erreurDest } = await supabase
        .from('destinataires')
        .insert(destinataires.map((profil_id) => ({ capsule_id: data.id, profil_id })));
      if (erreurDest) throw new Error(erreurDest.message);
    }
    await recharger();
  };

  // Crée un groupe avec ses membres et son premier sujet. Renvoie l'id du groupe.
  const creerGroupe = async ({ nom, image, membres, question }) => {
    const chemin = image ? await envoyerFichier(moi.id, { uri: image, type: 'image' }) : null;

    const { data, error } = await supabase
      .from('groupes')
      .insert({ nom, image: chemin, createur_id: moi.id })
      .select('id')
      .single();
    if (error) throw new Error(error.message);

    // Moi d'abord, puis les amis choisis
    const { error: erreurMembres } = await supabase
      .from('membres_groupe')
      .insert([moi.id, ...membres].map((profil_id) => ({ groupe_id: data.id, profil_id })));
    if (erreurMembres) throw new Error(erreurMembres.message);

    await creerSujet(data.id, question, false);
    await recharger();
    return data.id;
  };

  // Lance un nouveau sujet dans un groupe (révélation dans 7 jours)
  const creerSujet = async (groupeId, question, rechargerApres = true) => {
    const { error } = await supabase.from('sujets').insert({
      groupe_id: groupeId,
      question: question || 'Une photo de ta semaine',
      // Mode test (config.js) : révélation dans 1 min au lieu de 7 jours
      revelation: new Date(Date.now() + (MODE_TEST ? DELAI_TEST : 7 * JOUR)).toISOString(),
    });
    if (error) throw new Error(error.message);
    if (rechargerApres) await recharger();
  };

  const envoyerDemande = async (profilId) => {
    const { error } = await supabase.from('amities').insert({ demandeur_id: moi.id, ami_id: profilId });
    if (error) throw new Error(error.message);
    await recharger();
  };

  const accepterDemande = async (amitieId) => {
    const { error } = await supabase.from('amities').update({ statut: 'acceptee' }).eq('id', amitieId);
    if (error) throw new Error(error.message);
    await recharger();
  };

  // Refuser une demande = supprimer la ligne
  const refuserDemande = async (amitieId) => {
    const { error } = await supabase.from('amities').delete().eq('id', amitieId);
    if (error) throw new Error(error.message);
    await recharger();
  };

  // Se désabonner : on supprime l'amitié (dans un sens ou dans l'autre)
  const retirerAmi = async (profilId) => {
    const { error } = await supabase
      .from('amities')
      .delete()
      .or(`and(demandeur_id.eq.${moi.id},ami_id.eq.${profilId}),and(demandeur_id.eq.${profilId},ami_id.eq.${moi.id})`);
    if (error) throw new Error(error.message);
    await recharger();
  };

  // Cherche des utilisateurs par pseudo (sauf moi, ceux qui se sont cachés et ceux que j'ai bloqués)
  const rechercher = async (texte) => {
    const { data, error } = await supabase
      .from('profils')
      .select('id, pseudo, photo')
      .ilike('pseudo', `%${texte.replace(/[%_]/g, '')}%`)
      .neq('id', moi.id)
      .eq('visible_recherche', true)
      .limit(20);
    if (error) throw new Error(error.message);
    const { data: bloques } = await supabase.from('blocages').select('bloque_id').eq('bloqueur_id', moi.id);
    const idsBloques = (bloques || []).map((b) => b.bloque_id);
    return data
      .filter((p) => !idsBloques.includes(p.id))
      .map((p) => ({ id: p.id, nom: p.pseudo, photo: p.photo }));
  };

  // Supprime une de MES capsules (et son fichier s'il y en a un)
  const supprimerCapsule = async (capsule) => {
    if (capsule.chemin && !capsule.chemin.startsWith('http')) {
      const { error: erreurFichier } = await supabase.storage.from(BUCKET).remove([capsule.chemin]);
      if (erreurFichier) console.warn('Fichier :', erreurFichier.message); // on supprime la capsule quand même
    }
    const { error } = await supabase.from('capsules').delete().eq('id', capsule.id).eq('auteur_id', moi.id);
    if (error) throw new Error(error.message);
    await recharger();
  };

  // Supprime toute une conversation :
  // - MES lettres sont effacées pour de bon
  // - celles de l'ami ne peuvent pas l'être (elles sont à lui) : on les masque chez moi.
  //   S'il répond, sa nouvelle lettre n'est pas masquée, donc la conversation réapparaît.
  const supprimerConversation = async (lettresDuFil) => {
    const miennes = lettresDuFil.filter((l) => !l.nom).map((l) => l.id);
    const siennes = lettresDuFil.filter((l) => l.nom).map((l) => l.id);
    if (miennes.length > 0) {
      const { error } = await supabase.from('capsules').delete().in('id', miennes).eq('auteur_id', moi.id);
      if (error) throw new Error(error.message);
    }
    if (siennes.length > 0) {
      const apres = [...new Set([...lettresMasquees, ...siennes])];
      setLettresMasquees(apres);
      AsyncStorage.setItem(CLE_MASQUEES, JSON.stringify(apres)).catch(() => {});
    }
    await recharger();
  };

  // Le fil d'une lettre : on remonte jusqu'à la première lettre (repond_a),
  // puis on redescend en suivant les réponses. Renvoie les lettres de la plus ancienne à la plus récente.
  const filDeLettre = (id) => {
    let racine = lettres[id];
    if (!racine) return [];
    const vus = new Set([racine.id]);
    while (racine.repondA && lettres[racine.repondA] && !vus.has(racine.repondA)) {
      racine = lettres[racine.repondA];
      vus.add(racine.id);
    }
    const fil = [];
    const aVisiter = [racine];
    const dejaDansFil = new Set();
    while (aVisiter.length > 0) {
      const l = aVisiter.shift();
      if (dejaDansFil.has(l.id)) continue;
      dejaDansFil.add(l.id);
      fil.push(l);
      Object.values(lettres)
        .filter((r) => r.repondA === l.id)
        .forEach((r) => aVisiter.push(r));
    }
    return fil.sort((a, b) => a.creation - b.creation);
  };

  // ['id1', 'id2', 'id3'] → "lucy, ash +1"
  const nomsDestinataires = (ids, max = 2) => {
    const noms = ids
      .map((id) => amis.find((a) => a.id === id))
      .filter(Boolean)
      .map((a) => a.nom);
    if (noms.length <= max) return noms.join(', ');
    return `${noms.slice(0, max).join(', ')} +${noms.length - max}`;
  };

  // Les lettres reçues, ouvertes, que je n'ai pas encore lues
  const maintenant = Date.now();
  const nouvellesLettres = capsulesAmis.filter(
    (c) => c.media && c.media.type === 'lettre' && c.pourMoi && c.ouverture <= maintenant && !lettresLues.includes(c.id) && !lettresMasquees.includes(c.id)
  );

  const valeur = {
    moi,
    lettresLues,
    lettresMasquees,
    supprimerConversation,
    marquerLue,
    nouvellesLettres,
    chargement,
    amis,
    demandesRecues,
    demandesEnvoyees,
    mesCapsules,
    capsulesAmis,
    groupes,
    recharger,
    creerCapsule,
    supprimerCapsule,
    filDeLettre,
    creerGroupe,
    creerSujet,
    envoyerDemande,
    accepterDemande,
    refuserDemande,
    retirerAmi,
    rechercher,
    nomsDestinataires,
  };

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}
