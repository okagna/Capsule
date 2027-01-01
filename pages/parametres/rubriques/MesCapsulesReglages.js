import { Alert } from 'react-native';
import Ecran from '../composants/Ecran';
import Section from '../composants/Section';
import LigneReglage from '../composants/LigneReglage';
import { useDonnees } from '../../../utils/donnees';
import { estOuverte } from '../../../utils/dates';

export default function MesCapsulesReglages({ reglages, onChanger, aller, retour }) {
  const { mesCapsules, groupes } = useDonnees();

  const privees = mesCapsules.filter((c) => c.media && c.media.destinataires && c.media.destinataires.length > 0);
  const programmees = mesCapsules.filter((c) => !estOuverte(c.ouverture));
  const conservees = mesCapsules.filter((c) => estOuverte(c.ouverture));

  // Android accepte 3 boutons maximum dans une alerte : parfait pour les 3 durées
  const choisirDuree = () => {
    Alert.alert('Durée par défaut', 'Durée proposée quand tu crées une capsule', [
      { text: '48 h', onPress: () => onChanger('dureeParDefaut', '48 h') },
      { text: '7 j', onPress: () => onChanger('dureeParDefaut', '7 j') },
      { text: '1 mois', onPress: () => onChanger('dureeParDefaut', '1 mois') },
    ]);
  };

  return (
    <Ecran titre="Mes capsules" onRetour={retour}>
      <Section titre="Gérer">
        <LigneReglage
          premiere
          icone="lock-closed-outline"
          label="Capsules privées"
          aide="Adressées à des personnes précises"
          valeur={String(privees.length)}
          onPress={() => aller('liste', { filtre: 'privees' })}
        />
        <LigneReglage
          icone="people-outline"
          label="Capsules collectives"
          aide="Tes groupes et leurs sujets"
          valeur={String(groupes.length)}
          onPress={() => aller('groupes')}
        />
        <LigneReglage
          icone="hourglass-outline"
          label="Capsules programmées"
          aide="Encore scellées"
          valeur={String(programmees.length)}
          onPress={() => aller('liste', { filtre: 'programmees' })}
        />
        <LigneReglage
          icone="albums-outline"
          label="Contenus conservés"
          aide="Tes capsules déjà ouvertes"
          valeur={String(conservees.length)}
          onPress={() => aller('liste', { filtre: 'conservees' })}
        />
      </Section>

      <Section titre="Création">
        <LigneReglage
          premiere
          icone="timer-outline"
          label="Durée proposée par défaut"
          aide="Tu choisis toujours le délai à la création"
          valeur={reglages.dureeParDefaut}
          onPress={choisirDuree}
        />
      </Section>
    </Ecran>
  );
}
