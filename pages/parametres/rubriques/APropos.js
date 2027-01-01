import Ecran from '../composants/Ecran';
import Section from '../composants/Section';
import LigneReglage from '../composants/LigneReglage';
import { VERSION } from '../../../config';

export default function APropos({ aller, retour }) {
  const page = (p) => () => aller('texte', { page: p });
  return (
    <Ecran titre="À propos de Capsule" onRetour={retour}>
      <Section titre="L’application">
        <LigneReglage premiere icone="sparkles-outline" label="Présentation de Capsule" onPress={page('presentation')} />
        <LigneReglage icone="phone-portrait-outline" label="Version" valeur={VERSION} />
      </Section>

      <Section titre="Informations légales">
        <LigneReglage premiere icone="document-text-outline" label="Conditions générales d’utilisation" onPress={page('cgu')} />
        <LigneReglage icone="shield-outline" label="Politique de confidentialité" onPress={page('confidentialite')} />
        <LigneReglage icone="business-outline" label="Mentions légales" onPress={page('mentions')} />
        <LigneReglage icone="people-circle-outline" label="Règles communautaires et modération" onPress={page('regles')} />
      </Section>
    </Ecran>
  );
}
