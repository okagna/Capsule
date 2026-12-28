import { useState, useEffect } from 'react';
import { StyleSheet, View, Pressable, Alert, Image, ScrollView, Text, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PileCartes from './composants/PileCartes';
import QuestionDuMoment from './composants/QuestionDuMoment';
import Verre from '../../composants/Verre';
import { useDonnees } from '../../utils/donnees';
import { QUESTION_ACTIVE } from '../../config';

export default function Accueil({ onOuvrirAmis, onCreer, onRepondreQuestion, onOuvrirReglages, onOuvrirProfil, flou }) {
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const { capsulesAmis, amis, moi } = useDonnees();

  // L'heure actuelle, mise à jour toutes les 30 secondes
  // pour que le compte à rebours avance tout seul
  const [maintenant, setMaintenant] = useState(Date.now());
  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(Date.now()), 30 * 1000);
    return () => clearInterval(minuteur); // on arrête le minuteur quand on quitte l'écran
  }, []);

  const largeurCarte = width - 80;

  // Capsules des gens que tu suis, encore fermées, de la plus proche à la plus lointaine
  const aVenir = capsulesAmis
    .filter((c) => c.ouverture > maintenant)
    .sort((a, b) => a.ouverture - b.ouverture);

  // Si une capsule s'ouvre pendant qu'on regarde, on reste dans les limites de la pile
  const pageValide = Math.min(page, Math.max(0, aVenir.length - 1));

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>

        {/* En-tête : photo de profil à gauche, réglages à droite */}
        <View style={styles.entete}>
          <Pressable onPress={onOuvrirProfil} style={styles.avatar} hitSlop={6}>
            {moi.photo ? (
              <Image source={{ uri: moi.photo }} style={styles.avatarPhoto} />
            ) : (
              <Ionicons name="person" size={30} color="#3A2E7A" />
            )}
          </Pressable>
          <Pressable onPress={onOuvrirReglages} hitSlop={10}>
            <Ionicons name="settings-outline" size={30} color="#3B3858" />
          </Pressable>
        </View>

        {/* La pile de capsules */}
        <View style={styles.zonePile}>
          {aVenir.length === 0 ? (
            <View style={[styles.vide, { width: largeurCarte, height: largeurCarte * 0.88 }]}>
              <Ionicons name="hourglass-outline" size={40} color="#A796F0" />
              <Text style={styles.texteVide}>Aucune capsule en attente</Text>
              <Text style={styles.sousTexteVide}>
                {amis.length > 0
                  ? 'Les prochaines capsules de tes amis apparaîtront ici'
                  : 'Ajoute des amis pour voir leurs capsules'}
              </Text>
            </View>
          ) : (
            <PileCartes
              capsules={aVenir}
              largeur={largeurCarte}
              flou={flou}
              maintenant={maintenant}
              index={pageValide}
              onChangeIndex={setPage}
            />
          )}

          {/* Bouton amis en verre, posé sur le coin de la pile */}
          <Pressable
            onPress={onOuvrirAmis}
            style={({ pressed }) => [styles.boutonAmis, pressed && styles.appui]}
          >
            <Verre rayon={40} style={styles.verreAmis}>
              <Ionicons name="people" size={36} color="#7D4CF0" />
            </Verre>
          </Pressable>
        </View>

        {/* Points */}
        {aVenir.length > 1 && (
          <View style={styles.points}>
            {/* Un appui sur un point affiche directement cette capsule */}
            {aVenir.map((c, index) => (
              <Pressable key={c.id} onPress={() => setPage(index)} hitSlop={8}>
                <View style={[styles.point, index === pageValide && styles.pointActif]} />
              </Pressable>
            ))}
          </View>
        )}

        {/* Question du moment : une idée de capsule (désactivée pour l'instant, voir config.js) */}
        {QUESTION_ACTIVE && <QuestionDuMoment onPress={onRepondreQuestion} />}
      </ScrollView>

      {/* Bouton capsule en bas : créer une capsule */}
      <Pressable
        onPress={onCreer}
        style={({ pressed }) => [styles.boutonCapsule, pressed && styles.appui]}
        accessibilityLabel="Créer une capsule"
      >
        {/* Le halo est une vue à part, DERRIÈRE l'image : sur iPhone, une ombre posée
            directement sur le bouton (sans fond) pouvait recouvrir l'image */}
        <View style={styles.haloCapsule} />
        <Image source={require('../../assets/bouton-accueil.png')} style={styles.imageCapsule} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
  },
  contenu: {
    paddingTop: 70,
    paddingHorizontal: 24,
    paddingBottom: 170, // laisse la place au bouton capsule
    gap: 24,
  },

  // En-tête
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#D9D0FA',
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarPhoto: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },

  // Pile
  zonePile: {
    alignItems: 'center',
    marginTop: 100,
  },
  boutonAmis: {
    position: 'absolute',
    top: -14,
    right: -16,
  },
  verreAmis: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appui: {
    transform: [{ scale: 0.94 }],
  },
  vide: {
    borderRadius: 34,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#C9BDF7',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  texteVide: {
    fontSize: 17,
    fontWeight: '600',
    color: '#3A2E7A',
  },
  
  sousTexteVide: {
    textAlign: 'center',
    paddingHorizontal: 24,
    fontSize: 14,
    color: '#5B5675',
  },

  // Points
  points: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: -6,
  },
  point: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#D3CAF7',
  },
  pointActif: {
    backgroundColor: '#7D4CF0',
  },

  // Bouton capsule
  boutonCapsule: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
  },
  haloCapsule: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 3,
    right: 3,
    borderRadius: 30,
    backgroundColor: '#A98CF6',
    boxShadow: '0 12px 28px rgba(125, 76, 240, 0.45)',
  },
  imageCapsule: {
    width: 60,
    height: 109,
  },
});
