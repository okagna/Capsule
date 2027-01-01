import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Ecran from '../composants/Ecran';
import Section from '../composants/Section';
import { monStockage, formaterTaille } from '../../../utils/compte';
import { STOCKAGE_GRATUIT } from '../../../config';

// Le type d'un fichier d'après son extension
const genre = (nom, dossier) => {
  if (dossier === 'avatars') return { label: 'Photo de profil', icone: 'person-circle-outline' };
  const ext = (nom.split('.').pop() || '').toLowerCase();
  if (['mp4', 'mov', 'm4v', '3gp', 'webm'].includes(ext)) return { label: 'Vidéo', icone: 'videocam-outline' };
  return { label: 'Photo', icone: 'image-outline' };
};

const dateCourte = (texte) => {
  const d = new Date(texte);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

export default function Stockage({ retour }) {
  const [fichiers, setFichiers] = useState(null); // null = chargement
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    monStockage()
      .then(setFichiers)
      .catch((e) => setErreur(e.message));
  }, []);

  const utilise = (fichiers || []).reduce((total, f) => total + Number(f.octets || 0), 0);
  const disponible = Math.max(0, STOCKAGE_GRATUIT - utilise);
  const part = Math.min(1, utilise / STOCKAGE_GRATUIT);

  return (
    <Ecran titre="Stockage" onRetour={retour}>
      <View style={styles.carte}>
        {fichiers === null && !erreur ? (
          <ActivityIndicator color="#6E4FE8" />
        ) : erreur ? (
          <Text style={styles.erreur}>Impossible de calculer l’espace : {erreur}</Text>
        ) : (
          <>
            <Text style={styles.gros}>{formaterTaille(utilise)}</Text>
            <Text style={styles.sous}>utilisés sur {formaterTaille(STOCKAGE_GRATUIT)}</Text>
            <View style={styles.barre} accessibilityLabel={`${Math.round(part * 100)} % utilisés`}>
              <View style={[styles.rempli, { width: `${Math.max(part * 100, utilise > 0 ? 2 : 0)}%` }]} />
            </View>
            <View style={styles.chiffres}>
              <View>
                <Text style={styles.valeur}>{formaterTaille(disponible)}</Text>
                <Text style={styles.legende}>disponibles</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.valeur}>{formaterTaille(STOCKAGE_GRATUIT)}</Text>
                <Text style={styles.legende}>capacité totale</Text>
              </View>
            </View>
          </>
        )}
      </View>

      {fichiers && (
        <Section titre={`Ce qui prend de la place · ${fichiers.length}`}>
          {fichiers.length === 0 ? (
            <Text style={styles.vide}>Aucun fichier pour l’instant. Les lettres ne prennent presque pas de place.</Text>
          ) : (
            fichiers.slice(0, 30).map((f, i) => {
              const g = genre(f.nom, f.dossier);
              return (
                <View key={f.nom} style={[styles.ligne, i > 0 && styles.bordure]}>
                  <View style={styles.rondIcone}>
                    <Ionicons name={g.icone} size={20} color="#6E4FE8" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>{g.label}</Text>
                    <Text style={styles.legende}>Ajoutée le {dateCourte(f.cree_le)}</Text>
                  </View>
                  <Text style={styles.taille}>{formaterTaille(Number(f.octets || 0))}</Text>
                </View>
              );
            })
          )}
        </Section>
      )}
    </Ecran>
  );
}

const styles = StyleSheet.create({
  carte: { padding: 22, borderRadius: 24, backgroundColor: '#fff', minHeight: 120, justifyContent: 'center' },
  gros: { fontSize: 32, fontWeight: 'bold', color: '#1E1B4B' },
  sous: { marginTop: 2, fontSize: 15, color: '#5B5675' },
  barre: { marginTop: 18, height: 12, borderRadius: 6, backgroundColor: '#EEEAFB', overflow: 'hidden' },
  rempli: { height: 12, borderRadius: 6, backgroundColor: '#6E4FE8' },
  chiffres: { marginTop: 16, flexDirection: 'row', justifyContent: 'space-between' },
  valeur: { fontSize: 17, fontWeight: '700', color: '#1E1B4B' },
  legende: { fontSize: 13, color: '#5B5675' },
  erreur: { fontSize: 15, color: '#B42840' },
  vide: { padding: 16, fontSize: 14, color: '#5B5675' },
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
  taille: { fontSize: 15, fontWeight: '600', color: '#3A2E7A' },
});
