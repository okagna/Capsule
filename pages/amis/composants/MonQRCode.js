import { StyleSheet, Text, View, Pressable, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import Verre from '../../../composants/Verre';
import { MON_PROFIL, texteQRCode } from '../../../donnees/profil';

// Ton QR code : un ami le scanne pour t'ajouter
export default function MonQRCode({ onRetour, onScanner }) {
  const partager = () => {
    Share.share({ message: `Ajoute-moi sur Capsule ⏳ : @${MON_PROFIL.pseudo}` });
  };

  return (
    <View style={styles.container}>
      <View style={styles.entete}>
        <Pressable onPress={onRetour} hitSlop={10}>
          <Ionicons name="chevron-back" size={30} color="#1E1B4B" />
        </Pressable>
        <Text style={styles.titre}>Mon QR code</Text>
        <Pressable onPress={partager} hitSlop={10}>
          <Ionicons name="share-outline" size={26} color="#1E1B4B" />
        </Pressable>
      </View>

      <View style={styles.centre}>
        <Verre rayon={36} style={styles.carte}>
          <View style={styles.fondQR}>
            <QRCode
              value={texteQRCode(MON_PROFIL.id)}
              size={210}
              color="#1E1B4B"
              backgroundColor="#FFFFFF"
            />
          </View>
          <Text style={styles.nom}>{MON_PROFIL.nom}</Text>
          <Text style={styles.pseudo}>@{MON_PROFIL.pseudo}</Text>
        </Verre>

        <Text style={styles.aide}>Fais scanner ce code à un ami pour qu’il t’ajoute sur Capsule.</Text>
      </View>

      <Pressable onPress={onScanner} style={({ pressed }) => [styles.bouton, pressed && { opacity: 0.8 }]}>
        <Ionicons name="scan" size={22} color="#fff" />
        <Text style={styles.texteBouton}>Scanner un code</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEEAFB', paddingTop: 70, paddingHorizontal: 20, paddingBottom: 50 },
  entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  titre: { fontSize: 22, fontWeight: 'bold', color: '#1E1B4B' },
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  carte: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 28 },
  fondQR: { padding: 16, borderRadius: 24, backgroundColor: '#FFFFFF' },
  nom: { marginTop: 18, fontSize: 22, fontWeight: 'bold', color: '#1E1B4B' },
  pseudo: { marginTop: 4, fontSize: 15, color: '#6B6690' },
  aide: { marginTop: 22, fontSize: 15, color: '#5B5675', textAlign: 'center', paddingHorizontal: 20 },
  bouton: {
    height: 60, borderRadius: 30, backgroundColor: '#7D4CF0',
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
  },
  texteBouton: { fontSize: 17, fontWeight: '700', color: '#fff' },
});
