import { Alert } from 'react-native';
import Ecran from '../composants/Ecran';
import Section from '../composants/Section';
import LigneReglage from '../composants/LigneReglage';
import { demanderPermission } from '../../../utils/notifications';

// Chaque catégorie s'active / se désactive à part. Tout est enregistré côté serveur (App.js).
export default function Notifications({ reglages, onChanger, retour }) {
  // Activer une notification : on demande d'abord la permission au téléphone
  const basculer = async (cle, valeur) => {
    if (valeur && !(await demanderPermission())) {
      Alert.alert('Notifications bloquées', 'Autorise les notifications de Capsule dans les réglages du téléphone.');
      return;
    }
    onChanger(cle, valeur);
  };

  return (
    <Ecran titre="Notifications" onRetour={retour}>
      <Section titre="Mes capsules">
        <LigneReglage
          premiere
          icone="sparkles-outline"
          label="Révélations de capsules"
          aide="Quand une capsule (la tienne ou celle d’un ami) s’ouvre"
          active={reglages.notifOuverture}
          onBasculer={(v) => basculer('notifOuverture', v)}
        />
        <LigneReglage
          icone="moon-outline"
          label="Rappel la veille"
          aide="Un jour avant chaque révélation"
          active={reglages.rappelVeille}
          onBasculer={(v) => basculer('rappelVeille', v)}
        />
      </Section>

      <Section titre="Mes amis">
        <LigneReglage
          premiere
          icone="person-add-outline"
          label="Nouvelles capsules des personnes suivies"
          active={reglages.notifNouvellesCapsules}
          onBasculer={(v) => basculer('notifNouvellesCapsules', v)}
        />
      </Section>

      <Section titre="Capsules collectives">
        <LigneReglage
          premiere
          icone="mail-unread-outline"
          label="Invitations"
          aide="Quand on t’ajoute à un groupe"
          active={reglages.notifInvitationsGroupes}
          onBasculer={(v) => basculer('notifInvitationsGroupes', v)}
        />
        <LigneReglage
          icone="people-outline"
          label="Activité"
          aide="Nouveaux sujets et dépôts des membres"
          active={reglages.notifActiviteGroupes}
          onBasculer={(v) => basculer('notifActiviteGroupes', v)}
        />
      </Section>

      <Section titre="Général">
        <LigneReglage
          premiere
          icone="megaphone-outline"
          label="Notifications générales"
          aide="Nouveautés et informations sur Capsule"
          active={reglages.notifGenerales}
          onBasculer={(v) => basculer('notifGenerales', v)}
        />
      </Section>
    </Ecran>
  );
}
