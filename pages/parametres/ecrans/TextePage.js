import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Ecran from '../composants/Ecran';
import { PAGES } from '../textes';

// Une page de texte : présentation, centre d'aide, protection des données, pages légales
export default function TextePage({ page, retour }) {
  const p = PAGES[page];
  if (!p) return <Ecran titre="Page introuvable" onRetour={retour} />;

  return (
    <Ecran titre={p.titre} onRetour={retour}>
      {p.bientot ? (
        <View style={styles.bientot}>
          <Ionicons name="time-outline" size={32} color="#6E4FE8" />
          <Text style={styles.titreBientot}>Bientôt disponible</Text>
          <Text style={styles.texte}>Ce document sera publié avant le lancement officiel de Capsule.</Text>
        </View>
      ) : (
        p.sections.map((s) => (
          <View key={s.titre} style={styles.carte}>
            <Text style={styles.sousTitre}>{s.titre}</Text>
            <Text style={styles.texte}>{s.texte}</Text>
          </View>
        ))
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  carte: { padding: 18, borderRadius: 22, backgroundColor: '#fff', gap: 8 },
  sousTitre: { fontSize: 17, fontWeight: '700', color: '#1E1B4B' },
  texte: { fontSize: 15, lineHeight: 22, color: '#3B3858' },
  bientot: { alignItems: 'center', gap: 10, padding: 28, borderRadius: 24, backgroundColor: '#fff' },
  titreBientot: { fontSize: 18, fontWeight: '700', color: '#1E1B4B' },
});
