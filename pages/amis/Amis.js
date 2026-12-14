import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CartePersonne from './composants/CartePersonne';
import Verre from '../../composants/Verre';
import ImageFond from '../../composants/ImageFond';
import { CAPSULES_PARTAGEES } from '../../donnees/capsulesPartagees';
import { estOuverte, tempsRestant } from '../../utils/dates';

export default function Amis({ groupes, onAjouter, onOuvrirGroupe, onCreerGroupe, flou = true }) {
  // Quelle section est affichée : 'capsules' ou 'groupes'
  const [section, setSection] = useState('capsules');

  // On calcule le statut de chaque capsule à partir de sa date d'ouverture
  const personnes = [...CAPSULES_PARTAGEES]
    .sort((a, b) => a.ouverture - b.ouverture)
    .map((c) => {
      const ouverte = estOuverte(c.ouverture);
      return {
        ...c,
        ouverte,
        statut: ouverte ? "Se révèle aujourd'hui" : tempsRestant(c.ouverture),
      };
    });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
        <View style={styles.entete}>
          <View style={{ flex: 1 }}>
            <Text style={styles.titre}>Amis</Text>
            <Text style={styles.sousTitre}>
              {section === 'capsules' ? 'Les capsules des personnes que tu suis' : 'Vos sujets partagés'}
            </Text>
          </View>

          <Pressable onPress={onAjouter} style={({ pressed }) => pressed && styles.appui}>
            <Verre rayon={32} style={styles.boutonAjout}>
              <Ionicons name="person-add" size={26} color="#7D4CF0" />
            </Verre>
          </Pressable>
        </View>

        {/* Les 2 onglets : on change la section au clic */}
        <Verre rayon={22} style={styles.onglets}>
          <Onglet
            texte={`Capsules · ${personnes.length}`}
            icone="hourglass"
            actif={section === 'capsules'}
            onPress={() => setSection('capsules')}
          />
          <Onglet
            texte={`Groupes · ${groupes.length}`}
            icone="people"
            actif={section === 'groupes'}
            onPress={() => setSection('groupes')}
          />
        </Verre>

        {section === 'capsules' && (
          <View style={styles.liste}>
            {personnes.map((p) => (
              <CartePersonne key={p.id} personne={p} flou={flou} />
            ))}
          </View>
        )}

        {section === 'groupes' && (
          <View style={styles.liste}>
            {/* Bouton pour créer un nouveau groupe */}
            <Pressable onPress={onCreerGroupe} style={({ pressed }) => pressed && styles.appui}>
              <View style={styles.creerGroupe}>
                <Ionicons name="add-circle" size={26} color="#7D4CF0" />
                <Text style={styles.texteCreerGroupe}>Créer un groupe</Text>
              </View>
            </Pressable>

        {groupes.map((g) => (
          <Pressable key={g.id} onPress={() => onOuvrirGroupe(g.id)} style={({ pressed }) => pressed && { opacity: 0.8 }}>
            <Verre rayon={24} style={styles.carteGroupe}>
              <ImageFond uri={g.image} style={styles.imageGroupe} rayon={16} />
              <View style={{ flex: 1 }}>
                <Text style={styles.nomGroupe}>{g.nom}</Text>
                <Text style={styles.infoGroupe}>{g.membres.length} membres · 1 sujet en cours</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color="#3B3858" />
            </Verre>
          </Pressable>
        ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// Un bouton d'onglet : violet plein quand il est actif
function Onglet({ texte, icone, actif, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.onglet, actif && styles.ongletActif]}>
      <Ionicons name={icone} size={18} color={actif ? '#FFFFFF' : '#5B5675'} />
      <Text style={[styles.texteOnglet, actif && styles.texteOngletActif]}>{texte}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEAFB',
  },
  contenu: {
    paddingTop: 70,
    paddingHorizontal: 20,
    paddingBottom: 220, // laisse la place à la barre du bas
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  sousTitre: {
    fontSize: 15,
    color: '#5B5675',
    marginTop: 6,
  },
  boutonAjout: {
    width: 64,
    height: 64,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appui: {
    transform: [{ scale: 0.94 }],
  },
  liste: {
    gap: 14,
  },
  creerGroupe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 64,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#B9A6F5',
  },
  texteCreerGroupe: {
    fontSize: 17,
    fontWeight: '700',
    color: '#7D4CF0',
  },
  onglets: {
    flexDirection: 'row',
    padding: 5,
    marginBottom: 20,
  },
  onglet: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 17,
  },
  ongletActif: {
    backgroundColor: '#7D4CF0',
  },
  texteOnglet: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5B5675',
  },
  texteOngletActif: {
    color: '#FFFFFF',
  },
  enteteGroupes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 30,
    marginBottom: 12,
  },
  titreGroupes: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  voirTout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  texteVoirTout: {
    fontSize: 14,
    color: '#3B3858',
  },
  carteGroupe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
  },
  imageGroupe: {
    width: 60,
    height: 60,
  },
  nomGroupe: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E1B4B',
  },
  infoGroupe: {
    marginTop: 3,
    fontSize: 14,
    color: '#4A4570',
  },
});
