import { useState } from 'react';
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
import { GROUPES } from './donnees/groupes';
import QuestionPartagee from './pages/question/QuestionPartagee';
import { questionDeLaSemaine } from './donnees/questions';
import { calculerOuverture } from './utils/dates';
import { QUESTION_ACTIVE } from './config';

export default function App() {
  const [onglet, setOnglet] = useState('capsules');
  const [introFinie, setIntroFinie] = useState(false); // l'écran d'ouverture est-il terminé ?
  const [groupeOuvert, setGroupeOuvert] = useState(null); // identifiant du groupe affiché
  const [groupes, setGroupes] = useState(GROUPES); // la liste des groupes (on peut en ajouter)
  const [retourQR, setRetourQR] = useState('ajouterAmis'); // où revenir en quittant le QR code ou le scanner

  // Ouvre le QR code ou le scanner en retenant d'où on vient
  const ouvrirQR = (ecran) => {
    if (onglet !== 'monQR' && onglet !== 'scanner') setRetourQR(onglet);
    setOnglet(ecran);
  };

  // La liste des capsules (fausses données de départ)
  // Chaque capsule retient sa durée ET sa vraie date d'ouverture
  const [capsules, setCapsules] = useState([
    { id: '1', duree: '48 h', ouverture: calculerOuverture('48 h') },
    { id: '2', duree: '7 j', ouverture: calculerOuverture('7 j') },
    { id: '3', duree: '1 mois', ouverture: calculerOuverture('1 mois') },
    // Une lettre écrite il y a un an et ouverte depuis 1 h, pour tester l'ouverture
    {
      id: '4',
      duree: '1 an',
      creation: Date.now() - 365 * 24 * 60 * 60 * 1000,
      ouverture: Date.now() - 60 * 60 * 1000,
      media: {
        type: 'lettre',
        pour: 'Moi',
        texte: "Cher moi du futur,\n\nJ'espère que tu as tenu tes promesses et que tes projets ont avancé. Tu te souviens de cet hiver où tu codais la nuit ?\n\nSois fier du chemin parcouru, et continue.",
      },
    },
  ]);

  // Les réglages de l'appli (pour l'instant gardés en mémoire)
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

  // Appelée quand on valide une nouvelle capsule
  const ajouterCapsule = (duree, media) => {
    const nouvelle = {
      id: Date.now().toString(),
      duree,
      creation: Date.now(),
      ouverture: calculerOuverture(duree),
      media: media
        ? {
            uri: media.uri,
            type: media.type,
            texte: media.texte,
            pour: media.pour,
            destinataires: media.destinataires || [],
            visibilite: media.visibilite,
            sujet: media.sujet,
          }
        : null,
    };
    setCapsules([nouvelle, ...capsules]);
  };

  // Appelée quand on crée un groupe : on l'ajoute en haut de la liste puis on l'ouvre
  const ajouterGroupe = ({ nom, image, membres, question }) => {
    const nouveau = {
      id: 'g' + Date.now(),
      nom,
      image: image || `https://picsum.photos/seed/${encodeURIComponent(nom)}/800/500`,
      membres: [...membres, 'moi'],
      sujet: {
        question: question || 'Une photo de ta semaine',
        deposees: 0,
        revelation: Date.now() + 7 * 24 * 60 * 60 * 1000,
      },
      historique: [],
    };
    setGroupes([nouveau, ...groupes]);
    setGroupeOuvert(nouveau.id);
    setOnglet('groupe');
  };

  // Au lancement : l'écran d'ouverture d'abord
  if (!introFinie) {
    return <Ouverture onFin={() => setIntroFinie(true)} />;
  }

  return (
    <View style={{ flex: 1 }}>
      {onglet === 'capsules' && (
        <Accueil
          capsules={capsules}
          onOuvrirAmis={() => setOnglet('amis')}
          onCreer={() => setOnglet('creer')}
          onRepondreQuestion={() => setOnglet('question')}
          onOuvrirReglages={() => setOnglet('reglages')}
          onOuvrirProfil={() => setOnglet('profil')}
          flou={reglages.flou}
        />
      )}
      {onglet === 'amis' && (
        <Amis
          groupes={groupes}
          flou={reglages.flou}
          onCreerGroupe={() => setOnglet('creerGroupe')}
          onAjouter={() => setOnglet('ajouterAmis')}
          onOuvrirGroupe={(id) => {
            setGroupeOuvert(id);
            setOnglet('groupe');
          }}
        />
      )}
      {QUESTION_ACTIVE && onglet === 'question' && (
        <QuestionPartagee sujet={questionDeLaSemaine()} onRetour={() => setOnglet('capsules')} />
      )}
      {onglet === 'groupe' && (
        <Groupe
          groupe={groupes.find((g) => g.id === groupeOuvert) || groupes[0]}
          onRetour={() => setOnglet('amis')}
        />
      )}
      {onglet === 'creerGroupe' && (
        <CreerGroupe onCreer={ajouterGroupe} onRetour={() => setOnglet('amis')} />
      )}
      {onglet === 'ajouterAmis' && (
        <AjouterAmis
          onRetour={() => setOnglet('amis')}
          onScanner={() => ouvrirQR('scanner')}
          onMonQRCode={() => ouvrirQR('monQR')}
        />
      )}
      {onglet === 'profil' && (
        <Profil
          capsules={capsules}
          groupes={groupes}
          flou={reglages.flou}
          onRetour={() => setOnglet('capsules')}
          onOuvrirReglages={() => setOnglet('reglages')}
          onMonQRCode={() => ouvrirQR('monQR')}
        />
      )}
      {onglet === 'monQR' && (
        <MonQRCode onRetour={() => setOnglet(retourQR)} onScanner={() => ouvrirQR('scanner')} />
      )}
      {onglet === 'scanner' && (
        <Scanner onRetour={() => setOnglet(retourQR)} onMonQRCode={() => ouvrirQR('monQR')} />
      )}
      {onglet === 'creer' && (
        <Publication
          capsules={capsules}
          onAjouter={ajouterCapsule}
          dureeParDefaut={reglages.dureeParDefaut}
          flou={reglages.flou}
        />
      )}
      {onglet === 'reglages' && (
        <Parametres
          reglages={reglages}
          onChanger={changerReglage}
          onRetour={() => setOnglet('capsules')}
        />
      )}

      {/* Pas de barre sur l'accueil (il a son bouton), ni sur "Ajouter des amis", les réglages ou un groupe */}
      {!['capsules', 'ajouterAmis', 'reglages', 'groupe', 'question', 'creerGroupe', 'profil', 'monQR', 'scanner'].includes(onglet) && (
        <BarreNav actif={onglet} onChange={setOnglet} />
      )}
    </View>
  );
}
