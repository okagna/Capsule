import { StyleSheet, Text, View, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Ecran from '../composants/Ecran';
import Section from '../composants/Section';
import LigneReglage from '../composants/LigneReglage';

// Aperçu du profil (ce que voient les autres) + accès à la modification
export default function MonProfil({ retour, profil, onModifierProfil, onVoirProfil, onMonQRCode }) {
  const nomComplet = [profil?.prenom, profil?.nom].filter(Boolean).join(' ');

  return (
    <Ecran titre="Mon profil" onRetour={retour}>
      {/* Aperçu */}
      <View style={styles.apercu}>
        <Text style={styles.etiquette}>APERÇU · CE QUE VOIENT TES AMIS</Text>
        <View style={styles.avatar}>
          {profil?.photo ? (
            <Image source={{ uri: profil.photo }} style={styles.photo} />
          ) : (
            <Ionicons name="person" size={40} color="#7D4CF0" />
          )}
        </View>
        {nomComplet ? <Text style={styles.nomComplet}>{nomComplet}</Text> : null}
        <Text style={styles.pseudo}>@{profil?.pseudo}</Text>
        <Text style={[styles.bio, !profil?.bio && styles.bioVide]}>
          {profil?.bio || 'Pas encore de bio.'}
        </Text>
      </View>

      <Section titre="Modifier">
        <LigneReglage premiere icone="camera-outline" label="Photo de profil" onPress={onModifierProfil} />
        <LigneReglage icone="text-outline" label="Prénom et nom" valeur={nomComplet || 'À ajouter'} onPress={onModifierProfil} />
        <LigneReglage icone="at-outline" label="Nom d’utilisateur" valeur={`@${profil?.pseudo || ''}`} onPress={onModifierProfil} />
        <LigneReglage icone="chatbox-ellipses-outline" label="Biographie" valeur={profil?.bio ? '' : 'À ajouter'} onPress={onModifierProfil} />
      </Section>

      <Section titre="Voir">
        <LigneReglage premiere icone="eye-outline" label="Prévisualiser mon profil" onPress={onVoirProfil} />
        <LigneReglage icone="qr-code-outline" label="Mon QR code" onPress={onMonQRCode} />
      </Section>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  apercu: { alignItems: 'center', padding: 22, borderRadius: 24, backgroundColor: '#fff' },
  etiquette: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6, color: '#5B5675', marginBottom: 16 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#E4DCFC',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  photo: { width: 96, height: 96, borderRadius: 48 },
  nomComplet: { marginTop: 12, fontSize: 20, fontWeight: 'bold', color: '#1E1B4B' },
  pseudo: { marginTop: 4, fontSize: 15, fontWeight: '600', color: '#5B3FD9' },
  bio: { marginTop: 10, fontSize: 15, lineHeight: 21, color: '#3B3858', textAlign: 'center' },
  bioVide: { color: '#5B5675', fontStyle: 'italic' },
});
