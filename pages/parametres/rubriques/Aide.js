import Ecran from '../composants/Ecran';
import Section from '../composants/Section';
import LigneReglage from '../composants/LigneReglage';

export default function Aide({ aller, retour }) {
  return (
    <Ecran titre="Aide et assistance" onRetour={retour}>
      <Section titre="Comprendre Capsule">
        <LigneReglage premiere icone="book-outline" label="Centre d’aide" onPress={() => aller('texte', { page: 'guide' })} />
        <LigneReglage icone="help-circle-outline" label="Questions fréquentes" onPress={() => aller('faq')} />
      </Section>

      <Section titre="Nous écrire">
        <LigneReglage premiere icone="chatbubbles-outline" label="Contacter le support" onPress={() => aller('formulaire', { type: 'contact' })} />
        <LigneReglage icone="bug-outline" label="Signaler un problème technique" onPress={() => aller('formulaire', { type: 'probleme' })} />
        <LigneReglage icone="flag-outline" label="Signaler un contenu ou un utilisateur" onPress={() => aller('formulaire', { type: 'signalement' })} />
        <LigneReglage icone="bulb-outline" label="Envoyer une suggestion" onPress={() => aller('formulaire', { type: 'suggestion' })} />
      </Section>
    </Ecran>
  );
}
