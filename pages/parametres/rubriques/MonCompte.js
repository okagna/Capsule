import { Alert } from 'react-native';
import Ecran from '../composants/Ecran';
import Section from '../composants/Section';
import LigneReglage from '../composants/LigneReglage';
import { supabase } from '../../../utils/supabase';
import { annulerNotifications } from '../../../utils/notifications';

// 24/12/2026 à 14:05
const dateHeure = (texte) => {
  if (!texte) return '—';
  const d = new Date(texte);
  const deux = (n) => String(n).padStart(2, '0');
  return `${deux(d.getDate())}/${deux(d.getMonth() + 1)}/${d.getFullYear()} à ${deux(d.getHours())}:${deux(d.getMinutes())}`;
};

export default function MonCompte({ aller, retour, email, utilisateur }) {
  // On demande confirmation, puis Supabase ferme la session.
  // App.js entend la déconnexion et affiche l'écran de connexion tout seul.
  const seDeconnecter = () => {
    Alert.alert('Se déconnecter', 'Tu devras te reconnecter pour retrouver tes capsules.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter',
        style: 'destructive',
        onPress: async () => {
          await annulerNotifications().catch(() => {}); // plus de rappels pour ce compte
          const { error } = await supabase.auth.signOut();
          if (error) Alert.alert('Oups', 'La déconnexion a échoué, réessaie.');
        },
      },
    ]);
  };

  // Un e-mail en attente de confirmation (après un changement)
  const emailEnAttente = utilisateur?.new_email;

  return (
    <Ecran titre="Mon compte" onRetour={retour}>
      <Section titre="Adresse e-mail">
        <LigneReglage
          premiere
          icone="mail-outline"
          label={email}
          aide={emailEnAttente ? `En attente de confirmation : ${emailEnAttente}` : 'Sert à te connecter'}
          onPress={() => aller('email')}
        />
      </Section>

      <Section titre="Connexion">
        <LigneReglage premiere icone="log-in-outline" label="Méthode" valeur="E-mail et mot de passe" />
        <LigneReglage icone="calendar-outline" label="Compte créé le" valeur={dateHeure(utilisateur?.created_at).split(' à')[0]} />
        <LigneReglage icone="time-outline" label="Dernière connexion" aide={dateHeure(utilisateur?.last_sign_in_at)} />
        <LigneReglage icone="lock-closed-outline" label="Modifier le mot de passe" onPress={() => aller('motdepasse')} />
      </Section>

      <Section titre="Session">
        <LigneReglage premiere icone="exit-outline" label="Se déconnecter" danger onPress={seDeconnecter} />
      </Section>

      <Section titre="Zone sensible">
        <LigneReglage
          premiere
          icone="trash-outline"
          label="Supprimer mon compte"
          aide="Définitif : capsules, lettres, photos et amis"
          danger
          onPress={() => aller('supprimer')}
        />
      </Section>
    </Ecran>
  );
}
