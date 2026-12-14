import { StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';

// Effet "verre liquide" à la iOS, en couches empilées (de bas en haut) :
// 1. le flou de ce qu'il y a derrière (BlurView)
// 2. un voile blanc (ou de couleur pour un bouton "important")
// 3. un reflet clair en haut, comme la lumière sur du verre
// 4. un liseré : clair en haut, plus discret en bas (donne l'épaisseur)
//
// variante : 'normal' (verre laiteux) ou 'clair' (verre très transparent)
// teinte   : une couleur (ex. '#6E4FE8') pour un verre coloré, sinon rien
export default function Verre({ variante = 'normal', teinte, rayon = 999, style, children }) {
  const clair = variante === 'clair';

  const fond = teinte
    ? teinte
    : clair
      ? 'rgba(255, 255, 255, 0.12)'
      : 'rgba(255, 255, 255, 0.55)';

  const ombre = teinte
    ? `0 8px 22px ${teinte}8C` // lueur de la même couleur (8C ≈ 55 % d'opacité)
    : '0 8px 24px rgba(30, 27, 75, 0.14)';

  return (
    <View style={[{ borderRadius: rayon, boxShadow: ombre }, style]}>
      {/* Les couches de verre, coupées aux coins arrondis */}
      <View style={[styles.plein, { borderRadius: rayon, overflow: 'hidden' }]} pointerEvents="none">
        {!teinte && <BlurView intensity={clair ? 25 : 60} tint="light" style={styles.plein} />}
        <View style={[styles.plein, { backgroundColor: fond }]} />
        <View
          style={[
            styles.reflet,
            {
              borderTopLeftRadius: rayon,
              borderTopRightRadius: rayon,
              backgroundColor: teinte ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.4)',
            },
          ]}
        />
        <View style={[styles.plein, styles.liseret, { borderRadius: rayon }]} />
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  plein: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  reflet: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '48%',
  },
  liseret: {
    borderWidth: 1.5,
    borderTopColor: 'rgba(255, 255, 255, 0.95)',
    borderLeftColor: 'rgba(255, 255, 255, 0.6)',
    borderRightColor: 'rgba(255, 255, 255, 0.6)',
    borderBottomColor: 'rgba(255, 255, 255, 0.25)',
  },
});
