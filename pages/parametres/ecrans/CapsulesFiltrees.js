import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Ecran from '../composants/Ecran';
import Section from '../composants/Section';
import { useDonnees } from '../../../utils/donnees';
import { estOuverte, tempsRestant, formaterDate } from '../../../utils/dates';

// Une liste de MES capsules, filtrée : privées, programmées ou conservées (ouvertes)
const FILTRES = {
  privees: {
    titre: 'Capsules privées',
    explication: 'Seules les personnes choisies à la création peuvent les voir.',
    garder: (c) => c.media && c.media.destinataires && c.media.destinataires.length > 0,
    vide: 'Aucune capsule privée. Écris une lettre « Pour un ami » pour en créer une.',
  },
  programmees: {
    titre: 'Capsules programmées',
    explication: 'Encore scellées : personne ne peut les voir avant leur date.',
    garder: (c) => !estOuverte(c.ouverture),
    vide: 'Aucune capsule en attente.',
  },
  conservees: {
    titre: 'Contenus conservés',
    explication: 'Tes capsules déjà ouvertes. Supprime-les depuis Mes Capsules ou ton profil.',
    garder: (c) => estOuverte(c.ouverture),
    vide: 'Aucune capsule ouverte pour l’instant.',
  },
};

const nomType = (c) => {
  const t = c.media && c.media.type;
  if (t === 'lettre') return (c.media && c.media.titre) || 'Lettre';
  return t === 'video' ? 'Vidéo' : 'Photo';
};
const iconeType = (c) => {
  const t = c.media && c.media.type;
  return t === 'lettre' ? 'mail-outline' : t === 'video' ? 'videocam-outline' : 'image-outline';
};

export default function CapsulesFiltrees({ filtre, retour }) {
  const { mesCapsules, nomsDestinataires } = useDonnees();
  const f = FILTRES[filtre] || FILTRES.programmees;
  const liste = mesCapsules.filter(f.garder);

  return (
    <Ecran titre={f.titre} sousTitre={f.explication} onRetour={retour}>
      <Section titre={`${liste.length} capsule${liste.length > 1 ? 's' : ''}`}>
        {liste.length === 0 ? (
          <Text style={styles.vide}>{f.vide}</Text>
        ) : (
          liste.map((c, i) => {
            const ouverte = estOuverte(c.ouverture);
            const pour = c.media && c.media.destinataires && c.media.destinataires.length > 0
              ? `Pour ${nomsDestinataires(c.media.destinataires)}`
              : c.media && c.media.type === 'lettre' ? 'Pour toi' : `Visible par ${(c.media && c.media.visibilite || 'Mes abonnés').toLowerCase()}`;
            return (
              <View key={c.id} style={[styles.ligne, i > 0 && styles.bordure]}>
                <View style={styles.rondIcone}>
                  <Ionicons name={iconeType(c)} size={20} color="#6E4FE8" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label} numberOfLines={1}>{nomType(c)}</Text>
                  <Text style={styles.detail} numberOfLines={1}>{pour}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Ionicons name={ouverte ? 'lock-open-outline' : 'lock-closed-outline'} size={16} color="#6E4FE8" />
                  <Text style={styles.detail}>{ouverte ? formaterDate(c.ouverture) : tempsRestant(c.ouverture)}</Text>
                </View>
              </View>
            );
          })
        )}
      </Section>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 12 },
  bordure: { borderTopWidth: 1, borderTopColor: '#EEEAFB' },
  rondIcone: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#EEEAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: { fontSize: 16, fontWeight: '500', color: '#1E1B4B' },
  detail: { fontSize: 13, color: '#5B5675' },
  vide: { padding: 16, fontSize: 14, color: '#5B5675' },
});
