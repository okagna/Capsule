import { useEffect, useRef } from 'react';
import { StyleSheet, Text, Animated, Image, Easing, useWindowDimensions } from 'react-native';

// Écran d'ouverture en 4 temps :
// 1) la photo du coucher de soleil remplit l'écran
// 2) elle se resserre en pilule autour du soleil
// 3) le carré violet du logo grandit DERRIÈRE la pilule
// 4) la photo s'efface : on voit la pilule du logo → c'est le logo complet
export default function Ouverture({ onFin }) {
  const { width, height } = useWindowDimensions();

  const resserrer = useRef(new Animated.Value(0)).current; // 0 plein écran → 1 pilule
  const carre = useRef(new Animated.Value(0)).current; // 0 → 1 : le logo apparaît derrière
  const fondu = useRef(new Animated.Value(0)).current; // 0 → 1 : la photo s'efface
  const texte = useRef(new Animated.Value(0)).current; // 0 → 1 : le nom apparaît
  const ecran = useRef(new Animated.Value(1)).current; // 1 → 0 : tout s'efface à la fin

  // Mesures prises sur logo-capsule.png : la pilule fait 37,7 % de large,
  // 68,5 % de haut, et son centre est 2,3 % au-dessus du centre du logo
  const tailleLogo = Math.min(width * 0.62, 260);
  const largeurPilule = tailleLogo * 0.377;
  const hauteurPilule = tailleLogo * 0.685;
  const decalagePilule = -tailleLogo * 0.023;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(400),
      Animated.timing(resserrer, {
        toValue: 1,
        duration: 1200,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false, // width / height ne marchent pas avec le native driver
      }),
      Animated.timing(carre, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.back(1.4)), // petit rebond
        useNativeDriver: false,
      }),
      Animated.timing(fondu, { toValue: 1, duration: 350, useNativeDriver: false }),
      Animated.timing(texte, { toValue: 1, duration: 400, useNativeDriver: false }),
      Animated.delay(800),
      Animated.timing(ecran, { toValue: 0, duration: 350, useNativeDriver: false }),
    ]).start(() => onFin());
  }, []);

  // Le cadre de la photo : de tout l'écran à la pilule
  const cadre = {
    width: resserrer.interpolate({ inputRange: [0, 1], outputRange: [width, largeurPilule] }),
    height: resserrer.interpolate({ inputRange: [0, 1], outputRange: [height, hauteurPilule] }),
    borderRadius: resserrer.interpolate({ inputRange: [0, 1], outputRange: [0, largeurPilule / 2] }),
    transform: [{ translateY: resserrer.interpolate({ inputRange: [0, 1], outputRange: [0, decalagePilule] }) }],
    opacity: fondu.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
  };

  // Le logo : il grandit depuis la taille de la pilule jusqu'à sa vraie taille
  const styleLogo = {
    width: tailleLogo,
    height: tailleLogo,
    opacity: carre,
    transform: [{ scale: carre.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] }) }],
  };

  // Quand le nom apparaît, le logo remonte un peu pour lui faire de la place
  const monter = texte.interpolate({ inputRange: [0, 1], outputRange: [0, -40] });

  return (
    <Animated.View style={[styles.container, { opacity: ecran }]}>
      <Animated.View style={[styles.centre, { transform: [{ translateY: monter }] }]}>
        {/* Derrière : le logo complet */}
        <Animated.Image source={require('../../assets/logo-capsule.png')} style={[styles.logo, styleLogo]} />

        {/* Devant : la photo qui se resserre puis s'efface */}
        <Animated.View style={[styles.cadre, cadre]}>
          {/* L'image = l'intérieur de la pilule du logo : elle remplit toujours le cadre,
              donc à la fin elle a exactement la même place que dans le logo */}
          <Image source={require('../../assets/ouverture.jpg')} style={styles.photo} resizeMode="cover" />
        </Animated.View>
      </Animated.View>

      <Animated.View
        style={[
          styles.zoneTexte,
          {
            top: height / 2 + tailleLogo / 2 - 20,
            opacity: texte,
            transform: [{ translateY: texte.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
          },
        ]}
      >
        <Text style={styles.titre}>Cvpsule</Text>
        <Text style={styles.slogan}>Des souvenirs qui se révèlent avec le temps</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
  },
  centre: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    position: 'absolute',
  },
  cadre: {
    overflow: 'hidden', // tout ce qui dépasse de la pilule est caché
    justifyContent: 'center',
    alignItems: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  zoneTexte: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  titre: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#1E1B4B',
    letterSpacing: -0.5,
  },
  slogan: {
    marginTop: 6,
    fontSize: 15,
    color: '#5B5675',
  },
});
