import { useState, useEffect, useRef } from 'react';
import { View } from 'react-native';
import Accueil from './pages/accueil/Accueil';
import Amis from './pages/amis/Amis';
import AjouterAmis from './pages/amis/composants/AjouterAmis';
import Publication from './pages/publication/Publication';
import Parametres from './pages/parametres/Parametres';
import BarreNav from './pages/BarreNav/BarreNav';
import Ouverture from './pages/ouverture/Ouverture';
import Groupe from './pages/groupe/Groupe';
import CreerGroupe from './pages/groupe/CreerGroupe';
import Profil from './pages/profil/Profil';
import ModifierProfil from './pages/profil/ModifierProfil';
import MonQRCode from './pages/amis/composants/MonQRCode';
import Scanner from './pages/amis/composants/Scanner';
import QuestionPartagee from './pages/question/QuestionPartagee';
import { questionDeLaSemaine } from './donnees/questions';
import { QUESTION_ACTIVE } from './config';
import { supabase } from './utils/supabase';
import { DonneesProvider, useDonnees } from './utils/donnees';
import Connexion from './pages/connexion/Connexion';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { programmerNotifications } from './utils/notifications';
import { chargerPreferences, enregistrerPreferences } from './utils/preferences';

const CLE_REGLAGES = 'capsule.reglages'; // où les réglages sont rangés sur le téléphone
const REGLAGES_DEPART = {
  dureeParDefaut: '48 h',
  flou: true,
  notifOuverture: true,
  rappelVeille: false,
  notifNouvellesCapsules: true,
  notifInvitationsGroupes: true,
  notifActiviteGroupes: true,
  notifGenerales: true,
  visibiliteParDefaut: 'Mes abonnés',
};

// App : l'intro, puis la connexion, puis les écrans (avec les données de la base)
export default function App() {
  const [introFinie, setIntroFinie] = useState(false); // l'écran d'ouverture est-il terminé ?

  // La session de l'utilisateur connecté :
  // undefined = on ne sait pas encore, null = personne de connecté
  const [session, setSession] = useState(undefined);
  const [monProfil, setMonProfil] = useState(null); // { pseudo, photo } venant de la table profils

  useEffect(() => {
    // 1. Au démarrage : y a-t-il déjà quelqu'un de connecté sur ce téléphone ?
    supabase.auth.getSession().then(({ data }) => setSession(data.session));

    // 2. Ensuite : on écoute les connexions / déconnexions
    const { data } = supabase.auth.onAuthStateChange((_evenement, nouvelleSession) => {
      setSession(nouvelleSession);
    });

    // 3. Quand App disparaît, on arrête d'écouter
    return () => data.subscription.unsubscribe();
  }, []);

  // Dès qu'on connaît l'utilisateur, on va chercher son profil (pseudo, photo)
  const idUtilisateur = session?.user?.id;
  useEffect(() => {
    if (!idUtilisateur) {
      setMonProfil(null);
      return;
    }
    supabase
      .from('profils')
      .select('pseudo, photo, prenom, nom, bio, visible_recherche')
      .eq('id', idUtilisateur)
      .single()
      .then(({ data, error }) => {
        if (error) console.warn('Profil introuvable :', error.message);
        else setMonProfil(data);
      });
  }, [idUtilisateur]);

  // Au lancement : l'écran d'ouverture d'abord
  if (!introFinie) {
    return <Ouverture onFin={() => setIntroFinie(true)} />;
  }

  // On attend de savoir si quelqu'un est connecté (en général c'est déjà fini après l'intro)
  if (session === undefined) {
    return <View style={{ flex: 1, backgroundColor: '#EEEAFB' }} />;
  }

  // Personne de connecté : écran de connexion
  if (!session) {
    return <Connexion />;
  }

  // Moi = l'utilisateur connecté (id du compte + pseudo et photo de la table profils)
  const moi = {
    id: session.user.id,
    pseudo: monProfil?.pseudo || '…',
    photo: monProfil?.photo || null,
    prenom: monProfil?.prenom || '',
    nom: monProfil?.nom || '',
    bio: monProfil?.bio || '',
  };

  // key : si on change de compte, tout repart de zéro
  return (
    <DonneesProvider key={moi.id} moi={moi}>
      <Ecrans
        moi={moi}
        email={session.user.email}
        utilisateur={session.user}
        monProfil={monProfil}
        onProfilModifie={setMonProfil}
      />
    </DonneesProvider>
  );
}

// Les écrans de l'appli, une fois connecté
function Ecrans({ moi, email, utilisateur, monProfil, onProfilModifie }) {
  const { groupes, mesCapsules, capsulesAmis, creerCapsule, creerGroupe, recharger } = useDonnees();

  const [onglet, setOnglet] = useState('capsules');
  const [groupeOuvert, setGroupeOuvert] = useState(null); // identifiant du groupe affiché
  const [sujetCible, setSujetCible] = useState(null); // sujet de groupe auquel on répond (ou null)
  const [lettreCible, setLettreCible] = useState(null); // lettre reçue à laquelle on répond (ou null)
  const [retourQR, setRetourQR] = useState('ajouterAmis'); // où revenir en quittant le QR code ou le scanner
  const [retourModif, setRetourModif] = useState('profil'); // où revenir après "Modifier le profil"

  // Ouvre le QR code ou le scanner en retenant d'où on vient
  const ouvrirQR = (ecran) => {
    if (onglet !== 'monQR' && onglet !== 'scanner') setRetourQR(onglet);
    setOnglet(ecran);
  };

  // Les réglages de l'appli, sauvegardés sur le téléphone (AsyncStorage)
  const [reglages, setReglages] = useState(REGLAGES_DEPART);

  // Au démarrage : les réglages du téléphone d'abord (rapide), puis ceux du serveur (ils gagnent)
  useEffect(() => {
    let annule = false;
    (async () => {
      let locaux = {};
      try {
        const texte = await AsyncStorage.getItem(CLE_REGLAGES);
        if (texte) locaux = JSON.parse(texte);
      } catch (e) {} // rien de sauvegardé : on garde ceux de départ
      if (!annule) setReglages({ ...REGLAGES_DEPART, ...locaux });

      try {
        const serveur = await chargerPreferences(moi.id);
        const finaux = { ...REGLAGES_DEPART, ...locaux, ...(serveur || {}) };
        if (annule) return;
        setReglages(finaux);
        AsyncStorage.setItem(CLE_REGLAGES, JSON.stringify(finaux)).catch(() => {});
        // Première fois sur le serveur : on y envoie les réglages actuels
        if (!serveur) await enregistrerPreferences(moi.id, finaux);
      } catch (e) {
        console.warn('Préférences serveur :', e.message); // hors ligne : on garde ceux du téléphone
      }
    })();
    return () => {
      annule = true;
    };
  }, [moi.id]);

  // Change un seul réglage, en gardant les autres, puis sauvegarde (téléphone + serveur)
  const changerReglage = (cle, valeur) => {
    const nouveaux = { ...reglages, [cle]: valeur };
    setReglages(nouveaux);
    AsyncStorage.setItem(CLE_REGLAGES, JSON.stringify(nouveaux)).catch(() => {});
    enregistrerPreferences(moi.id, nouveaux).catch((e) => console.warn('Préférences serveur :', e.message));
  };

  // Notifications : on les reprogramme seulement si quelque chose a vraiment changé
  // (les données sont rechargées toutes les 60 s, inutile de tout refaire à chaque fois)
  const derniereProgrammation = useRef('');
  useEffect(() => {
    const empreinte = JSON.stringify([
      reglages.notifOuverture,
      reglages.rappelVeille,
      mesCapsules.map((c) => c.id + c.ouverture),
      capsulesAmis.map((c) => c.id + c.ouverture),
    ]);
    if (empreinte === derniereProgrammation.current) return;
    derniereProgrammation.current = empreinte;
    programmerNotifications({ mesCapsules, capsulesAmis, reglages }).catch((e) =>
      console.warn('Notifications :', e.message)
    );
  }, [mesCapsules, capsulesAmis, reglages.notifOuverture, reglages.rappelVeille]);

  // Créer un groupe puis l'ouvrir
  const ajouterGroupe = async (infos) => {
    const id = await creerGroupe(infos);
    setGroupeOuvert(id);
    setOnglet('groupe');
  };

  // Répondre au sujet d'un groupe : on ouvre l'écran de création avec ce sujet
  const repondreAuSujet = (sujet) => {
    setSujetCible(sujet);
    setOnglet('creer');
  };

  // Répondre à une lettre reçue : on ouvre l'écran de création en mode lettre
  const repondreALettre = (lettre) => {
    setSujetCible(null);
    setLettreCible(lettre);
    setOnglet('creer');
  };

  // Quitter l'écran de création : on oublie le sujet de groupe et la lettre
  const changerOnglet = (nouvel) => {
    if (nouvel !== 'creer') {
      setSujetCible(null);
      setLettreCible(null);
    }
    setOnglet(nouvel);
  };

  return (
    <View style={{ flex: 1 }}>
      {onglet === 'capsules' && (
        <Accueil
          onOuvrirAmis={() => changerOnglet('amis')}
          onCreer={() => changerOnglet('creer')}
          onRepondreQuestion={() => changerOnglet('question')}
          onOuvrirReglages={() => changerOnglet('reglages')}
          onOuvrirProfil={() => changerOnglet('profil')}
          flou={reglages.flou}
        />
      )}
      {onglet === 'amis' && (
        <Amis
          flou={reglages.flou}
          onCreerGroupe={() => changerOnglet('creerGroupe')}
          onRepondreLettre={repondreALettre}
          onAjouter={() => changerOnglet('ajouterAmis')}
          onOuvrirGroupe={(id) => {
            setGroupeOuvert(id);
            changerOnglet('groupe');
          }}
        />
      )}
      {QUESTION_ACTIVE && onglet === 'question' && (
        <QuestionPartagee sujet={questionDeLaSemaine()} onRetour={() => changerOnglet('capsules')} />
      )}
      {onglet === 'groupe' && groupes.find((g) => g.id === groupeOuvert) && (
        <Groupe
          groupe={groupes.find((g) => g.id === groupeOuvert)}
          onRepondre={repondreAuSujet}
          onRetour={() => changerOnglet('amis')}
        />
      )}
      {onglet === 'creerGroupe' && (
        <CreerGroupe onCreer={ajouterGroupe} onRetour={() => changerOnglet('amis')} />
      )}
      {onglet === 'ajouterAmis' && (
        <AjouterAmis
          onRetour={() => changerOnglet('amis')}
          onScanner={() => ouvrirQR('scanner')}
          onMonQRCode={() => ouvrirQR('monQR')}
        />
      )}
      {onglet === 'profil' && (
        <Profil
          moi={moi}
          flou={reglages.flou}
          onRetour={() => changerOnglet('capsules')}
          onOuvrirReglages={() => changerOnglet('reglages')}
          onMonQRCode={() => ouvrirQR('monQR')}
          onOuvrirGroupe={(id) => {
            setGroupeOuvert(id);
            changerOnglet('groupe');
          }}
          onCreerGroupe={() => changerOnglet('creerGroupe')}
          onModifier={() => {
            setRetourModif('profil');
            changerOnglet('modifierProfil');
          }}
        />
      )}
      {onglet === 'modifierProfil' && (
        <ModifierProfil
          moi={moi}
          onEnregistre={(profil) => {
            onProfilModifie(profil);
            recharger(); // les listes (amis, capsules...) reprennent le nouveau pseudo / la photo
          }}
          onRetour={() => changerOnglet(retourModif)}
        />
      )}
      {onglet === 'monQR' && (
        <MonQRCode moi={moi} onRetour={() => changerOnglet(retourQR)} onScanner={() => ouvrirQR('scanner')} />
      )}
      {onglet === 'scanner' && (
        <Scanner moi={moi} onRetour={() => changerOnglet(retourQR)} onMonQRCode={() => ouvrirQR('monQR')} />
      )}
      {onglet === 'creer' && (
        <Publication
          key={sujetCible ? sujetCible.id : lettreCible ? 'reponse-' + lettreCible.id : 'libre'}
          capsules={mesCapsules}
          onAjouter={creerCapsule}
          sujet={sujetCible}
          onFinSujet={() => changerOnglet('groupe')}
          reponse={lettreCible}
          onRepondreLettre={repondreALettre}
          // Réponse envoyée : on revient à l'écran de création normal
          onFinReponse={() => setLettreCible(null)}
          dureeParDefaut={reglages.dureeParDefaut}
          visibiliteParDefaut={reglages.visibiliteParDefaut}
          flou={reglages.flou}
        />
      )}
      {onglet === 'reglages' && (
        <Parametres
          moi={moi}
          reglages={reglages}
          profil={monProfil}
          email={email}
          utilisateur={utilisateur}
          onVoirProfil={() => changerOnglet('profil')}
          onOuvrirGroupe={(id) => {
            setGroupeOuvert(id);
            changerOnglet('groupe');
          }}
          onCreerGroupe={() => changerOnglet('creerGroupe')}
          onChanger={changerReglage}
          onModifierProfil={() => {
            setRetourModif('reglages');
            changerOnglet('modifierProfil');
          }}
          onMonQRCode={() => ouvrirQR('monQR')}
          onRetour={() => changerOnglet('capsules')}
        />
      )}

      {/* Pas de barre sur l'accueil (il a son bouton), ni sur "Ajouter des amis", les réglages ou un groupe */}
      {!['capsules', 'ajouterAmis', 'reglages', 'groupe', 'question', 'creerGroupe', 'profil', 'modifierProfil', 'monQR', 'scanner'].includes(onglet) && (
        <BarreNav actif={onglet} onChange={changerOnglet} />
      )}
    </View>
  );
}
