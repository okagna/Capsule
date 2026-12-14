import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { miniatureDe } from '../../../utils/media';
import { estOuverte } from '../../../utils/dates';
import { useDonnees } from '../../../utils/donnees';
import ImageFond from '../../../composants/ImageFond';

export default function ListeCapsules({ capsules, onRetour, flou = true, onOuvrir }) {
  const { nomsDestinataires } = useDonnees();
  return (
    <View style={styles.container}>
      {/* Retour */}
      <Pressable onPress={onRetour} style={styles.retour}>
        <Ionicons name="chevron-back" size={26} color="#3A2E7A" />
      </Pressable>

      <Text style={styles.titre}>Mes Capsules</Text>
      <Text style={styles.nombre}>
        {capsules.length} capsule{capsules.length > 1 ? 's' : ''}
      </Text>

      <ScrollView contentContainerStyle={styles.liste} showsVerticalScrollIndicator={false}>
        {capsules.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => onOuvrir && onOuvrir(c)}
            style={({ pressed }) => [styles.ligne, pressed && styles.appui]}
          >
            {c.media && c.media.type === 'lettre' ? (
              // Une lettre : une petite enveloppe à la place de la photo
              <View style={[styles.miniature, styles.enveloppe]}>
                <Ionicons
                  name={estOuverte(c.ouverture) ? 'mail-open-outline' : 'mail-outline'}
                  size={26}
                  color="#8A6F55"
                />
              </View>
            ) : (
              <ImageFond
                uri={miniatureDe(c)}
                style={styles.miniature}
                rayon={14}
                flou={!estOuverte(c.ouverture) && flou ? 12 : 0}
              >
                {/* Le bouton play seulement pour les vidéos */}
                {c.media && c.media.type === 'video' && (
                  <View style={styles.play}>
                    <Ionicons name="play" size={14} color="#fff" />
                  </View>
                )}
              </ImageFond>
            )}

            <View style={{ flex: 1 }}>
              <Text style={styles.duree}>
                {c.media && c.media.type === 'lettre' ? `Lettre · ${c.duree}` : c.duree}
              </Text>
              {c.media && c.media.destinataires && c.media.destinataires.length > 0 && (
                <Text style={styles.pour}>Pour {nomsDestinataires(c.media.destinataires)}</Text>
              )}
              {c.media && c.media.visibilite && (
                <Text style={styles.pour}>Visible par {c.media.visibilite.toLowerCase()}</Text>
              )}
            </View>

            <Ionicons
              name={estOuverte(c.ouverture) ? 'lock-open-outline' : 'lock-closed-outline'}
              size={20}
              color="#A796F0"
            />
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 150,
  },
  retour: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },
  titre: {
    fontSize: 28,
    color: '#3A2E7A',
    marginTop: 10,
  },
  nombre: {
    fontSize: 14,
    color: '#5B5675',
    marginTop: 4,
    marginBottom: 20,
  },
  liste: {
    paddingBottom: 20,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(167, 150, 240, 0.25)',
  },
  appui: {
    opacity: 0.6,
  },
  miniature: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pour: {
    fontSize: 13,
    color: '#5B5675',
    marginTop: 2,
  },
  enveloppe: {
    borderRadius: 14,
    backgroundColor: '#FFF3E3',
  },
  play: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  duree: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#3A2E7A',
  },
});
