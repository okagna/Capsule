import { useRef } from 'react';
import { StyleSheet, View, Animated, PanResponder, Pressable } from 'react-native';
import CarteProchaine from './CarteProchaine';

const SEUIL = 110; // distance (en points) à glisser pour changer de carte
const DECALAGE = 12; // de combien chaque carte derrière dépasse en haut

// Une pile de cartes façon Tinder :
// - glisser vers la GAUCHE : la carte s'envole, la suivante (derrière) passe devant
// - glisser vers la DROITE : la carte précédente revient par la gauche, par-dessus
// rendreCarte (facultatif) : une fonction qui dessine une carte ; sinon c'est CarteProchaine (l'accueil)
// onAppui (facultatif) : appelé quand on touche la carte du dessus
export default function PileCartes({ capsules, largeur, flou, maintenant, index, onChangeIndex, rendreCarte, onAppui }) {
  const x = useRef(new Animated.Value(0)).current;
  const sortie = largeur * 1.4; // distance pour qu'une carte sorte de l'écran

  // Le PanResponder est créé une seule fois : on lui donne les valeurs à jour via une ref
  const etat = useRef({});
  etat.current = { index, n: capsules.length, onChangeIndex, sortie };

  const glisse = useRef(
    PanResponder.create({
      // On ne prend la main que pour un geste plutôt horizontal (sinon on laisse défiler la page)
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => x.setValue(g.dx),
      onPanResponderRelease: (_, g) => {
        const { index, n, onChangeIndex, sortie } = etat.current;
        const fin = (nouvelIndex) => {
          onChangeIndex(nouvelIndex);
          x.setValue(0);
        };

        if (n > 1 && g.dx < -SEUIL) {
          // Vers la gauche : la carte du dessus s'envole → carte suivante
          Animated.timing(x, { toValue: -sortie, duration: 200, useNativeDriver: true })
            .start(() => fin((index + 1) % n));
        } else if (n > 1 && g.dx > SEUIL) {
          // Vers la droite : la carte précédente finit d'arriver → carte précédente
          Animated.timing(x, { toValue: sortie, duration: 200, useNativeDriver: true })
            .start(() => fin((index - 1 + n) % n));
        } else {
          // Pas assez loin : tout revient en place
          Animated.spring(x, { toValue: 0, useNativeDriver: true }).start();
        }
      },
    })
  ).current;

  const n = capsules.length;

  // --- Carte du dessus : elle ne bouge que quand on glisse vers la gauche ---
  const xDessus = x.interpolate({
    inputRange: [-sortie, 0, sortie],
    outputRange: [-sortie, 0, 0],
  });
  const rotationDessus = x.interpolate({
    inputRange: [-largeur, 0],
    outputRange: ['-8deg', '0deg'],
    extrapolate: 'clamp',
  });

  // --- Carte précédente : cachée à gauche, elle arrive quand on glisse vers la droite ---
  const xPrecedente = x.interpolate({
    inputRange: [0, sortie],
    outputRange: [-sortie, 0],
    extrapolate: 'clamp',
  });
  const rotationPrecedente = x.interpolate({
    inputRange: [0, sortie],
    outputRange: ['-8deg', '0deg'],
    extrapolate: 'clamp',
  });

  // --- Cartes derrière : elles avancent quand la carte du dessus part à gauche ---
  const avance = x.interpolate({
    inputRange: [-largeur, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const couches = Math.min(2, n - 1); // cartes visibles derrière (0, 1 ou 2)
  const suivante = couches >= 1 ? capsules[(index + 1) % n] : null;
  const apresSuivante = couches >= 2 ? capsules[(index + 2) % n] : null;
  const precedente = n > 1 ? capsules[(index - 1 + n) % n] : null;

  // Une carte derrière : plus petite et plus haute, elle grandit pendant qu'on glisse
  const styleDerriere = (rang) => ({
    transform: [
      {
        translateY: avance.interpolate({
          inputRange: [0, 1],
          outputRange: [-DECALAGE * rang * 2, -DECALAGE * (rang - 1) * 2],
        }),
      },
      {
        scale: avance.interpolate({
          inputRange: [0, 1],
          outputRange: [1 - 0.06 * rang, 1 - 0.06 * (rang - 1)],
        }),
      },
    ],
    opacity: avance.interpolate({
      inputRange: [0, 1],
      outputRange: [1 - 0.25 * rang, 1 - 0.25 * (rang - 1)],
    }),
  });

  const props = { largeur, flou, maintenant, pile: false };
  const carte = (c) => (rendreCarte ? rendreCarte(c) : <CarteProchaine capsule={c} {...props} />);
  const haut = DECALAGE * couches * 2;

  return (
    <View style={{ width: largeur, paddingTop: haut }} {...glisse.panHandlers}>
      {/* Les capsules suivantes, derrière (la plus lointaine d'abord) */}
      {apresSuivante && (
        <Animated.View pointerEvents="none" style={[styles.absolu, { top: haut }, styleDerriere(2)]}>
          {carte(apresSuivante)}
        </Animated.View>
      )}
      {suivante && (
        <Animated.View pointerEvents="none" style={[styles.absolu, { top: haut }, styleDerriere(1)]}>
          {carte(suivante)}
        </Animated.View>
      )}

      {/* La capsule du dessus */}
      <Animated.View style={{ transform: [{ translateX: xDessus }, { rotate: rotationDessus }] }}>
        <Pressable onPress={onAppui ? () => onAppui(capsules[index]) : undefined} disabled={!onAppui}>
          {carte(capsules[index])}
        </Pressable>
      </Animated.View>

      {/* La capsule précédente, qui revient par la gauche par-dessus tout */}
      {precedente && (
        <Animated.View
          pointerEvents="none"
          style={[styles.absolu, { top: haut, transform: [{ translateX: xPrecedente }, { rotate: rotationPrecedente }] }]}
        >
          {carte(precedente)}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  absolu: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
