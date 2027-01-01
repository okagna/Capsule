import { useState } from 'react';
import { Alert } from 'react-native';
import Ecran from '../composants/Ecran';
import Section from '../composants/Section';
import LigneReglage from '../composants/LigneReglage';
import { changerVisibiliteRecherche } from '../../../utils/compte';
import { useDonnees } from '../../../utils/donnees';

export default function Confidentialite({ moi, reglages, onChanger, aller, retour, profil }) {
  const { mesCapsules } = useDonnees();
  const [visible, setVisible] = useState(profil?.visible_recherche !== false);

  // Visible dans la recherche : enregistré directement dans le profil (côté serveur)
  const basculerVisible = async (valeur) => {
    setVisible(valeur);
    try {
      await changerVisibiliteRecherche(moi.id, valeur);
    } catch (e) {
      setVisible(!valeur);
      Alert.alert('Impossible', e.message);
    }
  };

  // Visibilité par défaut des photos / vidéos (Android : 3 boutons max dans une alerte)
  const choisirVisibilite = () => {
    Alert.alert('Mes nouvelles photos et vidéos', 'Qui pourra les voir une fois ouvertes ? (modifiable à chaque capsule)', [
      { text: 'Mes abonnés', onPress: () => onChanger('visibiliteParDefaut', 'Mes abonnés') },
      { text: 'Tout le monde', onPress: () => onChanger('visibiliteParDefaut', 'Tout le monde') },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  // Capsules privées = lettres adressées à des personnes précises
  const nbPrivees = mesCapsules.filter(
    (c) => c.media && c.media.destinataires && c.media.destinataires.length > 0
  ).length;

  return (
    <Ecran titre="Confidentialité et sécurité" onRetour={retour}>
      <Section titre="Visibilité du profil">
        <LigneReglage
          premiere
          icone="search-outline"
          label="Apparaître dans la recherche"
          aide={visible ? 'On peut te trouver avec ton pseudo' : 'On ne peut t’ajouter qu’avec ton QR code'}
          active={visible}
          onBasculer={basculerVisible}
        />
      </Section>

      <Section titre="Accès aux capsules">
        <LigneReglage
          premiere
          icone="people-outline"
          label="Photos et vidéos visibles par"
          valeur={reglages.visibiliteParDefaut}
          onPress={choisirVisibilite}
        />
        <LigneReglage
          icone="lock-closed-outline"
          label="Capsules privées"
          aide="Visibles uniquement par les personnes que tu choisis"
          valeur={String(nbPrivees)}
          onPress={() => aller('liste', { filtre: 'privees' })}
        />
        <LigneReglage
          icone="eye-off-outline"
          label="Flouter les capsules fermées"
          aide="Garde la surprise jusqu’à l’ouverture"
          active={reglages.flou}
          onBasculer={(v) => onChanger('flou', v)}
        />
      </Section>

      <Section titre="Sécurité">
        <LigneReglage premiere icone="hand-left-outline" label="Utilisateurs bloqués" onPress={() => aller('bloques')} />
        <LigneReglage
          icone="document-lock-outline"
          label="Protection des données"
          onPress={() => aller('texte', { page: 'donnees' })}
        />
      </Section>
    </Ecran>
  );
}
