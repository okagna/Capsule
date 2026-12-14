import { StyleSheet, Text, View, Pressable, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Section from './composants/Section';
import LigneReglage from './composants/LigneReglage';
import { supabase } from '../../utils/supabase';

export default function Parametres({ reglages, onChanger, onRetour, profil, email }) {
  const bientot = (nom) => {
    Alert.alert(nom, 'Cette fonction arrive bientôt.');
  };

  // Android accepte 3 boutons maximum dans une alerte : parfait pour les 3 durées
  const choisirDuree = () => {
    Alert.alert('Durée par défaut', 'Durée proposée quand tu crées une capsule', [
      { text: '48 h', onPress: () => onChanger('dureeParDefaut', '48 h') },
      { text: '7 j', onPress: () => onChanger('dureeParDefaut', '7 j') },
      { text: '1 mois', onPress: () => onChanger('dureeParDefaut', '1 mois') },
    ]);
  };

  const choisirQuiPeutEnvoyer = () => {
    Alert.alert('Qui peut m’envoyer des capsules ?', '', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Mes amis', onPress: () => onChanger('quiPeutEnvoyer', 'Mes amis') },
      { text: 'Tout le monde', onPress: () => onChanger('quiPeutEnvoyer', 'Tout le monde') },
    ]);
  };

  // On demande confirmation, puis Supabase ferme la session.
  // App.js entend la déconnexion et affiche l'écran de connexion tout seul.
  const seDeconnecter = () => {
    Alert.alert('Se déconnecter', 'Tu devras te reconnecter pour retrouver tes capsules.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.auth.signOut();
          if (error) Alert.alert('Oups', 'La déconnexion a échoué, réessaie.');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contenu}>
      {/* En-tête */}
      <View style={styles.entete}>
        <Pressable onPress={onRetour} style={styles.retour} hitSlop={10}>
          <Ionicons name="chevron-back" size={22} color="#1E1B4B" />
        </Pressable>
        <Text style={styles.titre}>Réglages</Text>
      </View>

      {/* Profil */}
      <Pressable
        onPress={() => bientot('Modifier le profil')}
        style={({ pressed }) => [styles.profil, pressed && styles.appui]}
      >
        <View style={styles.avatar}>
          <Ionicons name="person" size={28} color="#3A2E7A" />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={styles.nom}>{profil ? profil.pseudo : 'Chargement…'}</Text>
          <Text style={styles.pseudo} numberOfLines={1}>{email}</Text>
          <Text style={styles.modifier}>Modifier le profil</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#5B5675" />
      </Pressable>

      <Section titre="Mes capsules">
        <LigneReglage
          premiere
          icone="hourglass-outline"
          label="Durée par défaut"
          valeur={reglages.dureeParDefaut}
          onPress={choisirDuree}
        />
        <LigneReglage
          icone="eye-off-outline"
          label="Flouter les capsules fermées"
          aide="Garde la surprise jusqu’à l’ouverture"
          active={reglages.flou}
          onBasculer={(v) => onChanger('flou', v)}
        />
        <LigneReglage
          icone="paper-plane-outline"
          label="Qui peut m’envoyer des capsules"
          valeur={reglages.quiPeutEnvoyer}
          onPress={choisirQuiPeutEnvoyer}
        />
      </Section>

      <Section titre="Notifications">
        <LigneReglage
          premiere
          icone="notifications-outline"
          label="Une capsule s’ouvre"
          active={reglages.notifOuverture}
          onBasculer={(v) => onChanger('notifOuverture', v)}
        />
        <LigneReglage
          icone="person-add-outline"
          label="Nouvelles demandes d’amis"
          active={reglages.notifDemandes}
          onBasculer={(v) => onChanger('notifDemandes', v)}
        />
        <LigneReglage
          icone="moon-outline"
          label="Rappel la veille de l’ouverture"
          active={reglages.rappelVeille}
          onBasculer={(v) => onChanger('rappelVeille', v)}
        />
      </Section>

      <Section titre="Confidentialité">
        <LigneReglage
          premiere
          icone="lock-closed-outline"
          label="Compte privé"
          aide="Seuls tes amis voient tes capsules"
          active={reglages.comptePrive}
          onBasculer={(v) => onChanger('comptePrive', v)}
        />
        <LigneReglage icone="qr-code-outline" label="Mon QR code" onPress={() => bientot('Mon QR code')} />
        <LigneReglage icone="ban-outline" label="Personnes bloquées" valeur="0" onPress={() => bientot('Personnes bloquées')} />
      </Section>

      <Section titre="Général">
        <LigneReglage premiere icone="language-outline" label="Langue" valeur="Français" onPress={() => bientot('Langue')} />
        <LigneReglage icone="help-circle-outline" label="Aide et contact" onPress={() => bientot('Aide et contact')} />
      </Section>

      <Pressable
        onPress={seDeconnecter}
        style={({ pressed }) => [styles.deconnexion, pressed && styles.appui]}
      >
        <Text style={styles.texteDeconnexion}>Se déconnecter</Text>
      </Pressable>

      <Text style={styles.version}>Capsule · version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
  },
  contenu: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 50,
    gap: 24,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  retour: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  profil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 24,
    backgroundColor: '#fff',
  },
  appui: {
    opacity: 0.7,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#D9D0FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nom: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  pseudo: {
    fontSize: 14,
    color: '#5B5675',
  },
  modifier: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5B3FD9',
  },
  deconnexion: {
    height: 56,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  texteDeconnexion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B42840',
  },
  version: {
    textAlign: 'center',
    fontSize: 13,
    color: '#5B5675',
  },
});
