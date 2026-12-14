import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Pressable, Image, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDonnees } from '../../../utils/donnees';

// Fenêtre qui monte du bas pour choisir un ou plusieurs amis
// - plusieurs = false : un appui choisit la personne et ferme
// - plusieurs = true  : on coche, puis on valide
export default function ChoixAmis({ visible, plusieurs, selection, onValider, onFermer }) {
  const [coches, setCoches] = useState(selection);
  const { amis } = useDonnees();

  // À chaque ouverture, on repart de la sélection actuelle
  useEffect(() => {
    if (visible) setCoches(selection);
  }, [visible]);

  const appuyer = (id) => {
    if (!plusieurs) {
      onValider([id]);
      return;
    }
    if (coches.includes(id)) {
      setCoches(coches.filter((c) => c !== id)); // décocher
    } else {
      setCoches([...coches, id]); // cocher
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onFermer}>
      {/* Fond sombre : un appui dessus ferme la fenêtre */}
      <Pressable style={styles.fond} onPress={onFermer} />

      <View style={styles.feuille}>
        <View style={styles.poignee} />
        <Text style={styles.titre}>{plusieurs ? 'Choisis tes amis' : 'Choisis un ami'}</Text>

        <ScrollView style={{ maxHeight: 360 }}>
          {amis.length === 0 && (
            <Text style={styles.aucun}>Tu n’as pas encore d’amis. Ajoute-en depuis l’écran Amis.</Text>
          )}
          {amis.map((ami) => {
            const coche = coches.includes(ami.id);
            return (
              <Pressable
                key={ami.id}
                onPress={() => appuyer(ami.id)}
                style={({ pressed }) => [styles.ligne, pressed && { opacity: 0.6 }]}
              >
                <Image source={ami.photo ? { uri: ami.photo } : undefined} style={styles.photo} />
                <Text style={styles.nom}>{ami.nom}</Text>
                {plusieurs ? (
                  <Ionicons
                    name={coche ? 'checkmark-circle' : 'ellipse-outline'}
                    size={26}
                    color={coche ? '#6E4FE8' : '#C9BDF7'}
                  />
                ) : (
                  <Ionicons name="chevron-forward" size={20} color="#5B5675" />
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {plusieurs && (
          <Pressable
            onPress={() => onValider(coches)}
            style={[styles.valider, coches.length === 0 && { opacity: 0.5 }]}
            disabled={coches.length === 0}
          >
            <Text style={styles.texteValider}>
              Valider{coches.length > 0 ? ` (${coches.length})` : ''}
            </Text>
          </Pressable>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fond: {
    flex: 1,
    backgroundColor: 'rgba(30, 27, 75, 0.35)',
  },
  feuille: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
    gap: 6,
  },
  poignee: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#D3CAF7',
    marginBottom: 8,
  },
  titre: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1B4B',
    marginBottom: 6,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
  },
  photo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#D3CAF7',
  },
  nom: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: '#1E1B4B',
  },
  aucun: {
    fontSize: 15,
    color: '#5B5675',
    paddingVertical: 20,
    textAlign: 'center',
  },
  valider: {
    marginTop: 10,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6E4FE8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  texteValider: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
});
