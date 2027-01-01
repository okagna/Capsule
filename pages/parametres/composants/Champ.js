import { StyleSheet, Text, View, TextInput } from 'react-native';

// Un champ de formulaire avec son libellé
export default function Champ({ label, aide, multiligne, style, ...props }) {
  return (
    <View style={[{ gap: 8 }, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor="#8E88AE"
        multiline={multiligne}
        textAlignVertical={multiligne ? 'top' : 'center'}
        accessibilityLabel={label}
        style={[styles.input, multiligne && styles.multiligne]}
        {...props}
      />
      {aide ? <Text style={styles.aide}>{aide}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { marginLeft: 4, fontSize: 15, fontWeight: '600', color: '#1E1B4B' },
  input: {
    minHeight: 54,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#fff',
    fontSize: 16,
    color: '#1E1B4B',
  },
  multiligne: { minHeight: 140, paddingTop: 14, paddingBottom: 14 },
  aide: { marginLeft: 4, fontSize: 13, color: '#5B5675' },
});
