import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ChoixAmis from './ChoixAmis';
import { useDonnees } from '../../../utils/donnees';

const OPTIONS = ['Moi', 'Un ami', 'Plusieurs'];

// "Pour : Moi / Un ami / Plusieurs" + la fenêtre pour choisir les amis
export default function PourQui({ pour, onChangePour, destinataires, onChangeDestinataires }) {
  const [fenetreOuverte, setFenetreOuverte] = useState(false);
  const { nomsDestinataires } = useDonnees();

  const choisir = (option) => {
    Keyboard.dismiss();
    onChangePour(option);
    if (option === 'Moi') {
      onChangeDestinataires([]);
    } else {
      // "Un ami" : on ne garde qu'une personne
      if (option === 'Un ami' && destinataires.length > 1) {
        onChangeDestinataires(destinataires.slice(0, 1));
      }
      setFenetreOuverte(true);
    }
  };

  const valider = (ids) => {
    onChangeDestinataires(ids);
    setFenetreOuverte(false);
  };

  // Fermer sans rien choisir : on revient à "Moi"
  const fermer = () => {
    setFenetreOuverte(false);
    if (destinataires.length === 0) onChangePour('Moi');
  };

  const effacer = () => {
    onChangeDestinataires([]);
    onChangePour('Moi');
  };

  return (
    <View style={styles.zone}>
      <View style={styles.ligne}>
        <Text style={styles.label}>Pour</Text>
        {OPTIONS.map((o) => {
          const actif = pour === o;
          return (
            <Pressable key={o} onPress={() => choisir(o)} style={[styles.pastille, actif && styles.pastilleActive]}>
              <Text style={[styles.texte, actif && styles.texteActif]}>{o}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Les amis choisis */}
      {pour !== 'Moi' && destinataires.length > 0 && (
        <View style={styles.choisis}>
          <Pressable onPress={() => setFenetreOuverte(true)} style={styles.resume}>
            <Ionicons name="people" size={16} color="#6E4FE8" />
            <Text style={styles.texteResume}>{nomsDestinataires(destinataires)}</Text>
            <Text style={styles.modifier}>Modifier</Text>
          </Pressable>
          <Pressable onPress={effacer} hitSlop={10} style={styles.effacer}>
            <Ionicons name="close" size={16} color="#5B5675" />
          </Pressable>
        </View>
      )}

      <ChoixAmis
        visible={fenetreOuverte}
        plusieurs={pour === 'Plusieurs'}
        selection={destinataires}
        onValider={valider}
        onFermer={fermer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  zone: {
    gap: 8,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E1B4B',
    marginRight: 4,
  },
  pastille: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D3CAF7',
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  pastilleActive: {
    backgroundColor: '#1E1B4B',
    borderColor: '#1E1B4B',
  },
  texte: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1E1B4B',
  },
  texteActif: {
    color: '#fff',
    fontWeight: '600',
  },
  choisis: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resume: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  texteResume: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1E1B4B',
  },
  modifier: {
    fontSize: 13,
    fontWeight: '600',
    color: '#5B3FD9',
  },
  effacer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
