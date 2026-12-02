import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { miniatureDe } from '../../../utils/media';
import { estOuverte } from '../../../utils/dates';
import ImageFond from '../../../composants/ImageFond';

export default function CarteCapsule({ capsule, flou = true, onOuvrir }) {
  const verrouillee = !estOuverte(capsule.ouverture);
  const estVideo = capsule.media && capsule.media.type === 'video';
  const estLettre = capsule.media && capsule.media.type === 'lettre';


  return (
    <Pressable
      onPress={() => onOuvrir && onOuvrir(capsule)}
      style={({ pressed }) => [styles.carte, pressed && styles.appui]}
    >
      {estLettre ? (
        // Une lettre : une petite enveloppe à la place de la photo
        <View style={[styles.miniature, styles.enveloppe]}>
          <Ionicons name={verrouillee ? 'mail-outline' : 'mail-open-outline'} size={28} color="#8A6F55" />
        </View>
      ) : (
        <ImageFond
          uri={miniatureDe(capsule)}
          style={styles.miniature}
          rayon={14}
          flou={verrouillee && flou ? 12 : 0}
        >
          {/* Le bouton play seulement pour les vidéos */}
          {estVideo && (
            <View style={styles.play}>
              <Ionicons name="play" size={12} color="#fff" />
            </View>
          )}
        </ImageFond>
      )}

      <View style={styles.bas}>
        <Text style={styles.duree}>{capsule.duree}</Text>
        <Ionicons name={verrouillee ? 'lock-closed-outline' : 'lock-open-outline'} size={14} color="#A796F0" />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    width: 90,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 6,
    gap: 6,
  },
  appui: {
    transform: [{ scale: 0.95 }],
    opacity: 0.8,
  },
  miniature: {
    width: '100%',
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
  },
  enveloppe: {
    borderRadius: 14,
    backgroundColor: '#FFF3E3',
  },
  play: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingBottom: 2,
  },
  duree: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3A2E7A',
  },
});
