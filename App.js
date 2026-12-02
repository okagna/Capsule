import { useState } from 'react';
import { View } from 'react-native';
import Accueil from './pages/accueil/Accueil';
import Amis from './pages/amis/Amis';
import AjouterAmis from './pages/amis/composants/AjouterAmis';
import Publication from './pages/publication/Publication';
import Parametres from './pages/parametres/Parametres';
import BarreNav from './pages/BarreNav/BarreNav';
import { calculerOuverture } from './utils/dates';

export default function App() {
  const [onglet, setOnglet] = useState('capsules');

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
          }
        : null,
    };
    setCapsules([nouvelle, ...capsules]);
  };

  return (
    <View style={{ flex: 1 }}>
      {onglet === 'capsules' && (
        <Accueil
          capsules={capsules}
          onOuvrirAmis={() => setOnglet('amis')}
          onCreer={() => setOnglet('creer')}
          onOuvrirReglages={() => setOnglet('reglages')}
          flou={reglages.flou}
        />
      )}
      {onglet === 'amis' && <Amis onAjouter={() => setOnglet('ajouterAmis')} />}
      {onglet === 'ajouterAmis' && <AjouterAmis onRetour={() => setOnglet('amis')} />}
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

      {/* Pas de barre sur l'accueil (il a son bouton +), ni sur "Ajouter des amis", ni dans les réglages */}
      {onglet !== 'capsules' && onglet !== 'ajouterAmis' && onglet !== 'reglages' && (
        <BarreNav actif={onglet} onChange={setOnglet} />
      )}
    </View>
  );
}
