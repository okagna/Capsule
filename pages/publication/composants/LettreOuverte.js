import { StyleSheet, Text, View, Pressable, ScrollView, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { POLICE_MANUSCRITE } from './policeManuscrite';
import { formaterDate } from '../../../utils/dates';

// "il y a 1 an", "il y a 6 mois"... à partir de la date de création
function ilYa(creation) {
  const jours = Math.round((Date.now() - creation) / (24 * 60 * 60 * 1000));
  if (jours >= 330) {
    const ans = Math.round(jours / 365);
    return `il y a ${ans} an${ans > 1 ? 's' : ''}`;
  }
  if (jours >= 28) return `il y a ${Math.round(jours / 30)} mois`;
  return `il y a ${jours} jour${jours > 1 ? 's' : ''}`;
}

export default function LettreOuverte({ capsule, onFermer, onRepondre }) {
  const creation = capsule.creation || capsule.ouverture;
  const quand = ilYa(creation);

  const partager = async () => {
    await Share.share({ message: capsule.media.texte });
  };

  return (
    <View style={styles.container}>
      <View style={styles.entete}>
        <Pressable onPress={onFermer} style={styles.fermer} hitSlop={8}>
          <Ionicons name="close" size={22} color="#1E1B4B" />
        </Pressable>
        <View style={styles.badge}>
          <Ionicons name="lock-open-outline" size={14} color="#3A2E7A" />
          <Text style={styles.texteBadge}>Ouverte</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <Text style={styles.titre}>Une lettre de toi</Text>
      <Text style={styles.sousTitre}>écrite {quand} · le {formaterDate(creation)}</Text>

      {/* La lettre, comme un papier légèrement penché */}
      <View style={styles.zoneLettre}>
        <View style={styles.derriere} />
        <View style={styles.feuille}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.texte}>{capsule.media.texte}</Text>
          </ScrollView>
          <Text style={styles.signature}>— Toi, {quand}</Text>
        </View>
      </View>

      <View style={styles.boutons}>
        <Pressable onPress={partager} style={({ pressed }) => [styles.bouton, pressed && styles.appui]}>
          <Ionicons name="share-outline" size={19} color="#1E1B4B" />
          <Text style={styles.texteBouton}>Partager</Text>
        </Pressable>
        <Pressable
          onPress={onRepondre}
          style={({ pressed }) => [styles.bouton, styles.boutonPrincipal, pressed && styles.appui]}
        >
          <Ionicons name="create-outline" size={19} color="#fff" />
          <Text style={[styles.texteBouton, { color: '#fff' }]}>Répondre au futur</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 150,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fermer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  texteBadge: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A2E7A',
  },
  titre: {
    marginTop: 18,
    textAlign: 'center',
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  sousTitre: {
    marginTop: 4,
    textAlign: 'center',
    fontSize: 15,
    color: '#5B5675',
  },
  zoneLettre: {
    flex: 1,
    marginTop: 20,
    marginBottom: 18,
  },
  derriere: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: -6,
    height: 120,
    borderRadius: 24,
    backgroundColor: '#D9D0FA',
  },
  feuille: {
    flex: 1,
    borderRadius: 26,
    backgroundColor: '#FFFBF4',
    padding: 24,
    transform: [{ rotate: '-1.2deg' }],
    boxShadow: '0 16px 34px rgba(110, 79, 232, 0.2)',
  },
  texte: {
    fontFamily: POLICE_MANUSCRITE,
    fontSize: 23,
    lineHeight: 34,
    color: '#3B2E25',
  },
  signature: {
    alignSelf: 'flex-end',
    marginTop: 10,
    fontFamily: POLICE_MANUSCRITE,
    fontSize: 21,
    color: '#6E4FE8',
  },
  boutons: {
    flexDirection: 'row',
    gap: 10,
  },
  bouton: {
    flex: 1,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  boutonPrincipal: {
    flex: 1.4,
    backgroundColor: '#6E4FE8',
  },
  texteBouton: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  appui: {
    opacity: 0.7,
  },
});
