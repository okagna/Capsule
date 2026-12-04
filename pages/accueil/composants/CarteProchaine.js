import { StyleSheet, Text, View, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { compteARebours, formaterDate, formaterHeure, progression } from '../../../utils/dates';
import { formaterDuree } from '../../../utils/media';
import ImageFond from '../../../composants/ImageFond';

export default function CarteProchaine({ capsule, largeur, flou = true, maintenant, pile = true }) {
  const morceaux = compteARebours(capsule.ouverture, maintenant);
  const avancement = progression(capsule.creation, capsule.ouverture, maintenant);

  // "a scellé une vidéo · 0:42" ou "a scellé une photo"
  const estVideo = capsule.media && capsule.media.type === 'video';
  const description = estVideo
    ? `a scellé une vidéo · ${formaterDuree(capsule.media.duree)}`
    : 'a scellé une photo';

  return (
    <View style={{ width: largeur, paddingTop: pile ? 14 : 0 }}>
      {/* Carte derrière, pour l'effet de pile (désactivé quand PileCartes s'en occupe) */}
      {pile && <View style={styles.derriere} />}

      {/* L'ombre est sur une View à part : "overflow: hidden" la couperait */}
      <View style={styles.ombre}>
      <ImageFond
        uri={capsule.miniature}
        style={styles.carte}
        rayon={30}
        flou={flou ? 15 : 0}
      >
        {/* Voile sombre pour que le texte blanc reste lisible */}
        <View style={styles.voile} />

        {/* Qui l'a scellée */}
        <View style={styles.auteur}>
          <Image source={{ uri: capsule.photo }} style={styles.photo} />
          <View>
            <Text style={styles.nom}>{capsule.nom}</Text>
            <Text style={styles.description}>{description}</Text>
          </View>
        </View>

        <View style={{ flex: 1 }} />

        {/* Compte à rebours */}
        <View style={styles.ligneRevele}>
          <Ionicons name="lock-closed-outline" size={15} color="#fff" />
          <Text style={styles.revele}>SE RÉVÈLE DANS</Text>
        </View>

        <View style={styles.compteur}>
          {morceaux.map((m) => (
            <View key={m.unite} style={styles.morceau}>
              <Text style={styles.chiffre}>{m.valeur}</Text>
              <Text style={styles.unite}>{m.unite}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.date}>
          {formaterDate(capsule.ouverture)} · {formaterHeure(capsule.ouverture)}
        </Text>

        {/* Barre de progression */}
        <View style={styles.barre}>
          <View style={[styles.remplissage, { width: `${Math.round(avancement * 100)}%` }]} />
        </View>
      </ImageFond>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  derriere: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: 60,
    borderRadius: 26,
    backgroundColor: '#D9D0FA',
  },
  ombre: {
    borderRadius: 30,
    boxShadow: '0 14px 30px rgba(110, 79, 232, 0.25)',
  },
  carte: {
    height: 290,
    padding: 20,
  },
  voile: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 30,
    backgroundColor: 'rgba(30, 27, 75, 0.35)',
  },
  auteur: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 60, // laisse la place au bouton amis
  },
  photo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#fff',
  },
  nom: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  description: {
    fontSize: 13,
    color: '#fff',
  },
  ligneRevele: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  revele: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    color: '#fff',
  },
  compteur: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 14,
    marginTop: 4,
  },
  morceau: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  chiffre: {
    fontSize: 50,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: -1,
  },
  unite: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  date: {
    fontSize: 14,
    color: '#fff',
    marginTop: 2,
  },
  barre: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginTop: 14,
    overflow: 'hidden',
  },
  remplissage: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
  },
});
