import { StyleSheet, Text, View, Pressable, ScrollView, Image, Alert, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Verre from '../../composants/Verre';
import ImageFond from '../../composants/ImageFond';
import { useDonnees } from '../../utils/donnees';
import MesAmis from './MesAmis';
import { useState } from 'react';
import { estOuverte, tempsRestant } from '../../utils/dates';

export default function Profil({ moi, flou, onRetour, onOuvrirReglages, onMonQRCode, onModifier }) {
  const { width } = useWindowDimensions();
  const profil = moi;

  // Tout vient de la base : mes capsules, mes amis, mes groupes
  const { mesCapsules: capsules, amis, groupes, supprimerCapsule } = useDonnees();
  const [voirAmis, setVoirAmis] = useState(false); // la liste de mes amis est affichée ?

  // Appui long sur une capsule de la grille : proposer de la supprimer
  const proposerSuppression = (c) => {
    Alert.alert('Supprimer cette capsule ?', 'Elle sera effacée pour toujours.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await supprimerCapsule(c);
          } catch (e) {
            Alert.alert('Suppression impossible', e.message);
          }
        },
      },
    ]);
  };

  // 3 cases par ligne : (largeur de l'écran - marges - espaces) / 3
  const taille = (width - 40 - 2 * 8) / 3;

  const statistiques = [
    { label: 'Capsules', valeur: capsules.length },
    { label: 'Amis', valeur: amis.length },
    { label: 'Groupes', valeur: groupes.length },
  ];

  if (voirAmis) return <MesAmis onRetour={() => setVoirAmis(false)} />;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
        {/* En-tête */}
        <View style={styles.entete}>
          <Pressable onPress={onRetour} hitSlop={10}>
            <Ionicons name="chevron-back" size={30} color="#1E1B4B" />
          </Pressable>
          <Pressable onPress={onOuvrirReglages} hitSlop={10}>
            <Ionicons name="settings-outline" size={28} color="#3B3858" />
          </Pressable>
        </View>

        {/* Photo, nom, pseudo, bio */}
        <View style={styles.identite}>
          <Verre rayon={60} style={styles.cadrePhoto}>
            {profil.photo ? (
              <Image source={{ uri: profil.photo }} style={styles.photo} />
            ) : (
              <Ionicons name="person" size={56} color="#7D4CF0" />
            )}
          </Verre>
          <Text style={styles.nom}>{profil.pseudo}</Text>
        </View>

        {/* Chiffres */}
        <Verre rayon={24} style={styles.stats}>
          {statistiques.map((s, i) => (
            <Pressable
              key={s.label}
              // Appui sur « Amis » : la liste de mes amis
              onPress={s.label === 'Amis' ? () => setVoirAmis(true) : undefined}
              style={[styles.stat, i > 0 && styles.statSeparee]}
            >
              <Text style={styles.valeur}>{s.valeur}</Text>
              <Text style={styles.labelStat}>
                {s.label}
                {s.label === 'Amis' ? ' ›' : ''}
              </Text>
            </Pressable>
          ))}
        </Verre>

        {/* Boutons */}
        <View style={styles.boutons}>
          <Pressable
            onPress={onModifier}
            style={({ pressed }) => [styles.bouton, styles.boutonPlein, pressed && styles.appui]}
          >
            <Ionicons name="create-outline" size={20} color="#fff" />
            <Text style={styles.texteBoutonPlein}>Modifier le profil</Text>
          </Pressable>
          <Pressable onPress={onMonQRCode} style={({ pressed }) => pressed && styles.appui}>
            <Verre rayon={26} style={[styles.bouton, styles.boutonCarre]}>
              <Ionicons name="qr-code" size={24} color="#7D4CF0" />
            </Verre>
          </Pressable>
        </View>

        {/* Mes capsules en grille */}
        <Text style={styles.titreSection}>Mes capsules</Text>
        {capsules.length === 0 ? (
          <Text style={styles.vide}>Tu n’as encore scellé aucune capsule.</Text>
        ) : (
          <View style={styles.grille}>
            {capsules.map((c) => (
              <CaseCapsule key={c.id} capsule={c} taille={taille} flou={flou} onLongPress={() => proposerSuppression(c)} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// Une case de la grille : photo (floutée si fermée), lettre ou sablier
function CaseCapsule({ capsule, taille, flou, onLongPress }) {
  const ouverte = estOuverte(capsule.ouverture);
  const media = capsule.media;
  const avecImage = media && media.uri && media.type !== 'lettre';

  return (
    <Pressable
      onLongPress={onLongPress}
      delayLongPress={400}
      style={({ pressed }) => [styles.case, { width: taille, height: taille }, pressed && { opacity: 0.8 }]}
    >
      {avecImage ? (
        <ImageFond
          uri={media.uri}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          rayon={16}
          flou={ouverte || !flou ? 0 : 15}
        />
      ) : (
        <Ionicons
          name={media && media.type === 'lettre' ? 'mail' : 'hourglass'}
          size={30}
          color="#A796F0"
        />
      )}
      <View style={styles.etiquette}>
        <Ionicons name={ouverte ? 'lock-open' : 'lock-closed'} size={11} color="#fff" />
        <Text style={styles.texteEtiquette} numberOfLines={1}>
          {ouverte ? 'Ouverte' : tempsRestant(capsule.ouverture)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEEAFB' },
  contenu: { paddingTop: 70, paddingHorizontal: 20, paddingBottom: 60 },
  entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  identite: { alignItems: 'center', marginTop: 4 },
  cadrePhoto: { width: 120, height: 120, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  photo: { width: 120, height: 120, borderRadius: 60 },
  nom: { marginTop: 14, fontSize: 26, fontWeight: 'bold', color: '#1E1B4B' },
  pseudo: { marginTop: 4, fontSize: 15, color: '#6B6690' },
  bio: { marginTop: 10, fontSize: 15, color: '#3B3858', textAlign: 'center' },
  stats: { flexDirection: 'row', marginTop: 24, paddingVertical: 16 },
  stat: { flex: 1, alignItems: 'center' },
  statSeparee: { borderLeftWidth: 1, borderLeftColor: 'rgba(167, 150, 240, 0.35)' },
  valeur: { fontSize: 22, fontWeight: 'bold', color: '#1E1B4B' },
  labelStat: { marginTop: 2, fontSize: 13, color: '#6B6690' },
  boutons: { flexDirection: 'row', gap: 10, marginTop: 16 },
  bouton: { height: 52, justifyContent: 'center', alignItems: 'center' },
  boutonPlein: { flex: 1, flexDirection: 'row', gap: 8, borderRadius: 26, backgroundColor: '#7D4CF0' },
  texteBoutonPlein: { fontSize: 16, fontWeight: '700', color: '#fff' },
  boutonCarre: { width: 52 },
  appui: { opacity: 0.75, transform: [{ scale: 0.97 }] },
  titreSection: { marginTop: 30, marginBottom: 12, fontSize: 20, fontWeight: 'bold', color: '#1E1B4B' },
  vide: { fontSize: 15, color: '#5B5675' },
  grille: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  case: {
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  etiquette: {
    position: 'absolute',
    left: 6,
    right: 6,
    bottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: 'rgba(30, 27, 75, 0.55)',
  },
  texteEtiquette: { fontSize: 11, fontWeight: '600', color: '#fff' },
});
