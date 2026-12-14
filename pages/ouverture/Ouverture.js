import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Animated, Image } from 'react-native';

// Écran d'ouverture : le logo apparaît, puis tout s'efface et l'appli démarre.
export default function Ouverture({ onFin }) {
  const logo = useRef(new Animated.Value(0)).current; // 0 → 1 : apparition du logo
  const texte = useRef(new Animated.Value(0)).current; // 0 → 1 : apparition du texte
  const ecran = useRef(new Animated.Value(1)).current; // 1 → 0 : l'écran s'efface

  useEffect(() => {
    // Les animations s'enchaînent l'une après l'autre
    Animated.sequence([
      Animated.timing(logo, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(texte, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.delay(700),
      Animated.timing(ecran, { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start(() => onFin());
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: ecran }]}>
      <Animated.View
        style={{
          opacity: logo,
          transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
        }}
      >
        <Image source={require('../../assets/logo-capsule.png')} style={styles.logo} />
      </Animated.View>

      <Animated.View
        style={{
          opacity: texte,
          transform: [{ translateY: texte.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
          alignItems: 'center',
        }}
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
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  logo: {
    width: 170,
    height: 170,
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
