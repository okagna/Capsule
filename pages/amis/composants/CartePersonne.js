import { StyleSheet, Text, View, Pressable, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ImageFond from '../../../composants/ImageFond';

// Une carte par AMI (et plus une carte par capsule)
// personne = { nom, photo, capsules: [...], vedette, statut, nbFermees }
// vedette = la capsule mise en avant (la prochaine à s'ouvrir, sinon la plus récente)
export default function CartePersonne({ personne, flou = true, onOuvrir }) {
  const v = personne.vedette;
  const estLettre = v.media && v.media.type === 'lettre';
  const nb = personne.capsules.length;

  return (
    <Pressable onPress={onOuvrir} style={({ pressed }) => [styles.carte, pressed && styles.appui]}>
      <Image source={personne.photo ? { uri: personne.photo } : undefined} style={styles.photo} />

      <View style={styles.infos}>
        <Text style={styles.nom}>{personne.nom}</Text>
        <Text style={styles.nombre}>
          {nb} capsule{nb > 1 ? 's' : ''}
        </Text>
        <View style={styles.ligneStatut}>
          {personne.nbFermees > 0 && <Ionicons name="lock-closed-outline" size={14} color="#6B6685" />}
          <Text style={[styles.statut, personne.nbFermees === 0 && styles.statutOuvert]} numberOfLines={1}>
            {personne.statut}
          </Text>
        </View>
      </View>

      {/* Miniature de la capsule mise en avant */}
      <View>
        {estLettre ? (
          <View style={[styles.miniature, styles.enveloppe]}>
            <Ionicons name={v.ouverte ? 'mail-open-outline' : 'mail-outline'} size={34} color="#8A6F55" />
          </View>
        ) : (
          <ImageFond uri={v.miniature} style={styles.miniature} rayon={16} flou={!v.ouverte && flou ? 12 : 0}>
            {v.ouverte && v.media && v.media.type === 'video' && (
              <View style={styles.play}>
                <Ionicons name="play" size={18} color="#fff" />
              </View>
            )}
          </ImageFond>
        )}
        {/* Pastille avec le nombre de capsules s'il y en a plusieurs */}
        {nb > 1 && (
          <View style={styles.pastille}>
            <Text style={styles.textePastille}>{nb}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 24,
    padding: 10,
    paddingLeft: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
  },
  appui: { transform: [{ scale: 0.98 }] },
  photo: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#D3CAF7' },
  infos: { flex: 1, gap: 2 },
  nom: { fontSize: 18, fontWeight: 'bold', color: '#1E1B4B' },
  nombre: { fontSize: 13, color: '#6B6685' },
  ligneStatut: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statut: { flexShrink: 1, fontSize: 14, color: '#6B6685' },
  statutOuvert: { color: '#7D61F4', fontWeight: '600' },
  miniature: { width: 76, height: 76, justifyContent: 'center', alignItems: 'center' },
  enveloppe: { borderRadius: 16, backgroundColor: '#FFF3E3' },
  play: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pastille: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 24,
    height: 24,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#EEEAFB',
    backgroundColor: '#7D4CF0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textePastille: { fontSize: 12, fontWeight: '700', color: '#fff' },
});
