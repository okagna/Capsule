import { StyleSheet, Text, View, Pressable, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Une ligne de réglage :
// - avec un interrupteur si on lui donne "active" et "onBasculer"
// - sinon, une ligne cliquable avec une valeur et une flèche ›
export default function LigneReglage({ icone, label, aide, valeur, active, onBasculer, onPress, premiere }) {
  const estInterrupteur = onBasculer !== undefined;

  return (
    <Pressable
      onPress={estInterrupteur ? () => onBasculer(!active) : onPress}
      style={({ pressed }) => [
        styles.ligne,
        !premiere && styles.bordure,
        pressed && styles.appui,
      ]}
    >
      <View style={styles.rondIcone}>
        <Ionicons name={icone} size={20} color="#6E4FE8" />
      </View>

      <View style={styles.textes}>
        <Text style={styles.label}>{label}</Text>
        {aide && <Text style={styles.aide}>{aide}</Text>}
      </View>

      {estInterrupteur ? (
        <Switch
          value={active}
          onValueChange={onBasculer}
          trackColor={{ false: '#CFC8E8', true: '#7D61F4' }}
          thumbColor="#fff"
        />
      ) : (
        <View style={styles.droite}>
          {valeur ? <Text style={styles.valeur}>{valeur}</Text> : null}
          <Ionicons name="chevron-forward" size={18} color="#5B5675" />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 60,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bordure: {
    borderTopWidth: 1,
    borderTopColor: '#EEEAFB',
  },
  appui: {
    backgroundColor: '#F7F5FE',
  },
  rondIcone: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#EEEAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textes: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1E1B4B',
  },
  aide: {
    fontSize: 13,
    color: '#5B5675',
  },
  droite: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  valeur: {
    fontSize: 15,
    color: '#5B5675',
  },
});
