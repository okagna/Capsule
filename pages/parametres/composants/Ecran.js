import { StyleSheet, Text, View, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Le cadre commun à tous les écrans des Paramètres : bouton retour, titre, contenu qui défile
export default function Ecran({ titre, sousTitre, onRetour, children }) {
  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.entete}>
          <Pressable onPress={onRetour} style={styles.retour} hitSlop={10} accessibilityLabel="Retour">
            <Ionicons name="chevron-back" size={22} color="#1E1B4B" />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.titre} numberOfLines={2}>{titre}</Text>
            {sousTitre ? <Text style={styles.sousTitre}>{sousTitre}</Text> : null}
          </View>
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEEAFB' },
  contenu: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 60, gap: 24 },
  entete: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  retour: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titre: { fontSize: 26, fontWeight: 'bold', color: '#1E1B4B' },
  sousTitre: { marginTop: 2, fontSize: 14, color: '#5B5675' },
});
