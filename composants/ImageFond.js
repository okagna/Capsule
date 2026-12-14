import { View, StyleSheet, Platform } from 'react-native';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';

// Une image en fond, avec du contenu par-dessus (remplace ImageBackground).
// Le flou se fait en deux couches :
// 1. blurRadius sur l'image elle-même : marche partout (iOS, Android, web)
// 2. sur iOS, un calque "verre dépoli" (expo-blur) en plus, pour l'effet givré
export default function ImageFond({ uri, style, rayon = 0, flou = 0, children }) {
  // flou 12 → intensité 60, flou 15 → 75 (au maximum 100)
  const intensite = Math.min(100, flou * 5);

  return (
    <View style={[style, { borderRadius: rayon, overflow: 'hidden' }]}>
      <Image
        source={{ uri }}
        style={styles.plein}
        contentFit="cover"
        transition={200}
        blurRadius={flou > 0 ? flou * 2 : 0}
      />

      {flou > 0 && Platform.OS === 'ios' && (
        <BlurView intensity={intensite} tint="default" style={styles.plein} />
      )}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  // Remplit tout le bloc, derrière le contenu
  plein: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
