import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { tempsRestant, formaterDate } from '../../../utils/dates';
import ImageFond from '../../../composants/ImageFond';

// Une capsule à venir : tout est centré, comme sur la maquette
export default function CarteProchaine({ capsule, largeur, flou = true, maintenant, etiquette = 'Prochaine capsule' }) {
  const hauteur = Math.round(largeur * 0.88);

  return (
    <View style={[styles.ombre, { width: largeur }]}>
      <ImageFond uri={capsule.miniature} style={{ height: hauteur }} rayon={34} flou={flou ? 15 : 0}>
        {/* Voile violet pour que le texte blanc reste lisible */}
        <View style={styles.voile} />

        <View style={styles.contenu}>
          <View style={styles.pastille}>
            <Text style={styles.textePastille}>{etiquette}</Text>
          </View>

          <Text style={styles.temps}>{tempsRestant(capsule.ouverture)}</Text>
          <Text style={styles.date}>{formaterDate(capsule.ouverture)}</Text>

          <Ionicons name="lock-closed" size={30} color="#fff" style={styles.cadenas} />
        </View>
      </ImageFond>
    </View>
  );
}

const styles = StyleSheet.create({
  ombre: {
    borderRadius: 34,
    boxShadow: '0 16px 34px rgba(110, 79, 232, 0.28)',
  },
  voile: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(110, 79, 232, 0.22)',
  },
  contenu: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  pastille: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  textePastille: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E1B4B',
  },
  temps: {
    marginTop: 18,
    fontSize: 40,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: -0.5,
  },
  date: {
    marginTop: 6,
    fontSize: 18,
    color: '#fff',
  },
  cadenas: {
    marginTop: 30,
  },
});
