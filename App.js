import { useState, useEffect } from 'react';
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
import MonQRCode from './pages/amis/composants/MonQRCode';
import Scanner from './pages/amis/composants/Scanner';
import QuestionPartagee from './pages/question/QuestionPartagee';
import { questionDeLaSemaine } from './donnees/questions';
import { QUESTION_ACTIVE } from './config';
import { supabase } from './utils/supabase';
import { DonneesProvider, useDonnees } from './utils/donnees';
import Connexion from './pages/connexion/Connexion';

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
      .select('pseudo, photo')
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
  const moi = { id: session.user.id, pseudo: monProfil?.pseudo || '…', photo: monProfil?.photo || null };

  // key : si on change de compte, tout repart de zéro
  return (
    <DonneesProvider key={moi.id} moi={moi}>
      <Ecrans moi={moi} email={session.user.email} monProfil={monProfil} />
    </DonneesProvider>
  );
}

// Les écrans de l'appli, une fois connecté
function Ecrans({ moi, email, monProfil }) {
  const { groupes, mesCapsules, creerCapsule, creerGroupe } = useDonnees();

  const [onglet, setOnglet] = useState('capsules');
  const [groupeOuvert, setGroupeOuvert] = useState(null); // identifiant du groupe affiché
  const [sujetCible, setSujetCible] = useState(null); // sujet de groupe auquel on répond (ou null)
  const [retourQR, setRetourQR] = useState('ajouterAmis'); // où revenir en quittant le QR code ou le scanner

  // Ouvre le QR code ou le scanner en retenant d'où on vient
  const ouvrirQR = (ecran) => {
    if (onglet !== 'monQR' && onglet !== 'scanner') setRetourQR(onglet);
    setOnglet(ecran);
  };

  // Les réglages de l'appli (pour l'instant gardés en mémoire sur le téléphone)
  const [reglages, setReglages] = useState({
    dureeParDefaut: '48 h',
    flou: true,
    quiPeutEnvoyer: 'Mes amis',
    notifOuverture: true,
    notifDemandes: true,
    rappelVeille: false,
    comptePrive: true,
  });

  // Change un seul réglage, en gardant les autres
  const changerReglage = (cle, valeur) => {
    setReglages({ ...reglages, [cle]: valeur });
  };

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

  // Quitter l'écran de création : on oublie le sujet de groupe
  const changerOnglet = (nouvel) => {
    if (nouvel !== 'creer') setSujetCible(null);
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
          key={sujetCible ? sujetCible.id : 'libre'}
          capsules={mesCapsules}
          onAjouter={creerCapsule}
          sujet={sujetCible}
          onFinSujet={() => changerOnglet('groupe')}
          dureeParDefaut={reglages.dureeParDefaut}
          flou={reglages.flou}
        />
      )}
      {onglet === 'reglages' && (
        <Parametres
          reglages={reglages}
          profil={monProfil}
          email={email}
          onChanger={changerReglage}
          onRetour={() => changerOnglet('capsules')}
        />
      )}

      {/* Pas de barre sur l'accueil (il a son bouton), ni sur "Ajouter des amis", les réglages ou un groupe */}
      {!['capsules', 'ajouterAmis', 'reglages', 'groupe', 'question', 'creerGroupe', 'profil', 'monQR', 'scanner'].includes(onglet) && (
        <BarreNav actif={onglet} onChange={changerOnglet} />
      )}
    </View>
  );
}
