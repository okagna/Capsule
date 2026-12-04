import { useRef } from 'react';
import { StyleSheet, View, Animated, PanResponder } from 'react-native';
import CarteProchaine from './CarteProchaine';

const SEUIL = 110; // distance (en points) à glisser pour passer à la carte suivante
const DECALAGE = 12; // de combien chaque carte derrière dépasse en haut

// Une pile de cartes façon Tinder : la capsule affichée devant, les vraies capsules
// suivantes juste derrière (un peu plus petites). Quand on fait glisser celle du dessus,
// la suivante grandit et prend sa place.
export default function PileCartes({ capsules, largeur, flou, maintenant, index, onChangeIndex }) {
  const x = useRef(new Animated.Value(0)).current;

  // Le PanResponder est créé une seule fois : on lui donne les valeurs à jour via une ref
  const etat = useRef({});
  etat.current = { index, n: capsules.length, onChangeIndex, largeur };

  const glisse = useRef(
    PanResponder.create({
      // On ne prend la main que pour un geste plutôt horizontal (sinon on laisse défiler la page)
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => x.setValue(g.dx),
      onPanResponderRelease: (_, g) => {
        const { index, n, onChangeIndex, largeur } = etat.current;

        if (n > 1 && Math.abs(g.dx) > SEUIL) {
          // Assez loin : la carte s'envole, puis la suivante passe devant
          const sens = g.dx > 0 ? 1 : -1;
          Animated.timing(x, { toValue: sens * largeur * 1.4, duration: 200, useNativeDriver: true }).start(() => {
            onChangeIndex((index + 1) % n); // après la dernière, on revient à la première
            x.setValue(0);
          });
        } else {
          // Pas assez loin : la carte revient en place
          Animated.spring(x, { toValue: 0, useNativeDriver: true }).start();
        }
      },
    })
  ).current;

  // La carte du dessus penche un peu quand on la fait glisser
  const rotation = x.interpolate({
    inputRange: [-largeur, 0, largeur],
    outputRange: ['-8deg', '0deg', '8deg'],
  });

  // 0 quand la carte du dessus est en place, 1 quand on l'a glissée d'une largeur
  const avance = x.interpolate({
    inputRange: [-largeur, 0, largeur],
    outputRange: [1, 0, 1],
    extrapolate: 'clamp',
  });

  const n = capsules.length;
  const couches = Math.min(2, n - 1); // cartes visibles derrière (0, 1 ou 2)
  const suivante = couches >= 1 ? capsules[(index + 1) % n] : null;
  const apresSuivante = couches >= 2 ? capsules[(index + 2) % n] : null;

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

  return (
    <View style={{ width: largeur, paddingTop: DECALAGE * couches * 2 }}>
      {/* Les capsules suivantes, derrière (la plus lointaine d'abord) */}
      {apresSuivante && (
        <Animated.View pointerEvents="none" style={[styles.derriere, { top: DECALAGE * couches * 2 }, styleDerriere(2)]}>
          <CarteProchaine capsule={apresSuivante} {...props} />
        </Animated.View>
      )}
      {suivante && (
        <Animated.View pointerEvents="none" style={[styles.derriere, { top: DECALAGE * couches * 2 }, styleDerriere(1)]}>
          <CarteProchaine capsule={suivante} {...props} />
        </Animated.View>
      )}

      {/* La capsule du dessus, qu'on fait glisser */}
      <Animated.View
        {...glisse.panHandlers}
        style={{ transform: [{ translateX: x }, { rotate: rotation }] }}
      >
        <CarteProchaine capsule={capsules[index]} {...props} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  derriere: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});
