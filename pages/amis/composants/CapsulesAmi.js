import { StyleSheet, Text, View, ScrollView, Pressable, Image, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ImageFond from '../../../composants/ImageFond';
import { formaterDate, tempsRestant } from '../../../utils/dates';
import { useDonnees } from '../../../utils/donnees';

// Toutes les capsules d'un ami
// personne = { nom, photo, capsules } (chaque capsule a déjà "ouverte" calculé)
export default function CapsulesAmi({ personne, flou = true, onRetour, onLire }) {
  const { retirerAmi } = useDonnees();

  const desabonner = () => {
    Alert.alert(
      `Se désabonner de ${personne.nom} ?`,
      'Vous ne verrez plus les capsules l’un de l’autre. Il faudra renvoyer une demande pour vous suivre à nouveau.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Se désabonner',
          style: 'destructive',
          onPress: async () => {
            try {
              await retirerAmi(personne.id);
              onRetour();
            } catch (e) {
              Alert.alert('Impossible', e.message);
            }
          },
        },
      ]
    );
  };

  const appui = (c) => {
    const estLettre = c.media && c.media.type === 'lettre';
    if (!c.ouverte) {
      Alert.alert('Capsule scellée 🔒', `Elle se révélera ${tempsRestant(c.ouverture).toLowerCase()}.`);
    } else if (estLettre) {
      onLire(c);
    } else {
      Alert.alert(personne.nom, 'Sa capsule est ouverte ! (la lecture des photos et vidéos arrive bientôt)');
    }
  };

  const fermees = personne.capsules.filter((c) => !c.ouverte);
  const ouvertes = personne.capsules.filter((c) => c.ouverte);

  const ligne = (c) => {
    const type = c.media && c.media.type;
    const estLettre = type === 'lettre';
    const nomType = estLettre ? 'Lettre' : type === 'video' ? 'Vidéo' : 'Photo';
    return (
      <Pressable key={c.id} onPress={() => appui(c)} style={({ pressed }) => [styles.ligne, pressed && { opacity: 0.6 }]}>
        {estLettre ? (
          <View style={[styles.miniature, styles.enveloppe]}>
            <Ionicons name={c.ouverte ? 'mail-open-outline' : 'mail-outline'} size={26} color="#8A6F55" />
          </View>
        ) : (
          <ImageFond uri={c.miniature} style={styles.miniature} rayon={14} flou={!c.ouverte && flou ? 12 : 0}>
            {type === 'video' && (
              <View style={styles.play}>
                <Ionicons name="play" size={14} color="#fff" />
              </View>
            )}
          </ImageFond>
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.principal} numberOfLines={1}>
            {(c.media && c.media.titre) || nomType}
            {c.pourMoi ? ' · pour toi' : ''}
          </Text>
          <Text style={styles.detail}>
            {c.ouverte ? `Ouverte le ${formaterDate(c.ouverture)}` : tempsRestant(c.ouverture)}
          </Text>
        </View>
        <Ionicons name={c.ouverte ? 'lock-open-outline' : 'lock-closed-outline'} size={20} color="#A796F0" />
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.entete}>
        <Pressable onPress={onRetour} style={styles.retour} hitSlop={10}>
          <Ionicons name="chevron-back" size={28} color="#1E1B4B" />
        </Pressable>
        <Pressable onPress={desabonner} style={({ pressed }) => [styles.desabonner, pressed && { opacity: 0.6 }]}>
          <Ionicons name="person-remove-outline" size={16} color="#D64545" />
          <Text style={styles.texteDesabonner}>Se désabonner</Text>
        </Pressable>
      </View>

      <View style={styles.identite}>
        <Image source={personne.photo ? { uri: personne.photo } : undefined} style={styles.photo} />
        <Text style={styles.nom}>{personne.nom}</Text>
        <Text style={styles.nombre}>
          {personne.capsules.length} capsule{personne.capsules.length > 1 ? 's' : ''}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
        {fermees.length > 0 && <Text style={styles.titreSection}>À venir</Text>}
        {fermees.map(ligne)}
        {ouvertes.length > 0 && <Text style={styles.titreSection}>Ouvertes</Text>}
        {ouvertes.map(ligne)}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEEAFB', paddingTop: 60, paddingHorizontal: 24, paddingBottom: 190 },
  retour: { width: 44, height: 44, justifyContent: 'center' },
  entete: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  desabonner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E3B4B4',
    backgroundColor: '#fff',
  },
  texteDesabonner: { fontSize: 14, fontWeight: '600', color: '#D64545' },
  identite: { alignItems: 'center', marginBottom: 10 },
  photo: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#D3CAF7' },
  nom: { marginTop: 10, fontSize: 24, fontWeight: 'bold', color: '#1E1B4B' },
  nombre: { marginTop: 2, fontSize: 14, color: '#6B6690' },
  titreSection: { marginTop: 18, marginBottom: 4, fontSize: 18, fontWeight: '700', color: '#1E1B4B' },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(167, 150, 240, 0.25)',
  },
  miniature: { width: 56, height: 56, justifyContent: 'center', alignItems: 'center' },
  enveloppe: { borderRadius: 14, backgroundColor: '#FFF3E3' },
  play: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  principal: { fontSize: 17, fontWeight: '600', color: '#3A2E7A' },
  detail: { fontSize: 13, color: '#5B5675', marginTop: 2 },
});
