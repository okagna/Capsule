import { StyleSheet, View, Pressable } from 'react-native';
import { Ionicons, AntDesign } from '@expo/vector-icons';
import{BlurView} from 'expo-blur';

const ONGLETS = [
  { id: 'capsules', lib: Ionicons, icone: 'hourglass-outline' },
  { id: 'amis', lib: Ionicons, icone: 'people' },
  { id: 'creer', lib: Ionicons, icone: 'add' },
];

export default function BarreNav({ actif, onChange }) {
  return (
    <View style={styles.barre}>

       <View style={styles.fondVerre} pointerEvents="none">
                  <BlurView intensity={999} tint="light" style={styles.plein} />

        </View>


      {ONGLETS.map((onglet) => {
        const estActif = actif === onglet.id;
        const Icone = onglet.lib;

        return (
          <Pressable
            key={onglet.id}
            onPress={() => onChange(onglet.id)}
            style={({ pressed }) => [
              styles.bouton,
              estActif && styles.boutonActif,
              pressed && styles.appui,
            ]}
          >
            <Icone
              name={onglet.icone}
              size={28}
              color={estActif ? '#fff' : '#3B3858'}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  barre: {
    position: 'absolute',
    bottom: '10%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: '20%',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    padding: 10,
    borderRadius: 999,
    boxShadow: '0 5px 20px rgba(123, 96, 246, 0.25)',
  },

  // Le calque de flou : collé aux 4 bords de la barre
  fondVerre: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 999,
    overflow: 'hidden',
  },

  plein: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  bouton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  boutonActif: {
    backgroundColor: '#6E4FE8',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.75)',
    boxShadow: '0 8px 22px rgba(110, 79, 232, 0.55)',
  },
  appui: {
    transform: [{ scale: 0.92 }],
  },
});
