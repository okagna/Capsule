import { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CartePersonne from './composants/CartePersonne';
import CapsulesAmi from './composants/CapsulesAmi';
import Verre from '../../composants/Verre';
import ImageFond from '../../composants/ImageFond';
import { useDonnees } from '../../utils/donnees';
import LettreOuverte from '../publication/composants/LettreOuverte';
import { estOuverte, tempsRestant } from '../../utils/dates';

export default function Amis({ onAjouter, onOuvrirGroupe, onCreerGroupe, onRepondreLettre, flou = true }) {
  const { capsulesAmis, groupes, demandesRecues, supprimerCapsule } = useDonnees();
  // Quelle section est affichée : 'capsules' ou 'groupes'
  const [section, setSection] = useState('capsules');
  // La lettre d'un ami qu'on est en train de lire (ou null)
  const [lettreLue, setLettreLue] = useState(null);
  // L'ami dont on regarde toutes les capsules (son id, ou null)
  const [amiOuvert, setAmiOuvert] = useState(null);

  // On regroupe les capsules par AMI : une seule carte par personne
  // Les lettres ne sont pas ici : elles sont dans Mes Capsules › Lettres › Reçues
  const partagees = capsulesAmis.filter((c) => !(c.media && c.media.type === 'lettre'));
  const parAmi = {};
  partagees.forEach((c) => {
    if (!parAmi[c.auteurId]) parAmi[c.auteurId] = { id: c.auteurId, nom: c.nom, photo: c.photo, capsules: [] };
    parAmi[c.auteurId].capsules.push({ ...c, ouverte: estOuverte(c.ouverture) });
  });

  const personnes = Object.values(parAmi).map((p) => {
    const fermees = p.capsules.filter((c) => !c.ouverte).sort((a, b) => a.ouverture - b.ouverture);
    const ouvertes = p.capsules.filter((c) => c.ouverte).sort((a, b) => b.ouverture - a.ouverture);
    return {
      ...p,
      capsules: [...fermees, ...ouvertes], // les prochaines d'abord, puis les ouvertes (récentes d'abord)
      nbFermees: fermees.length,
      // La capsule mise en avant : la prochaine à s'ouvrir, sinon la dernière ouverte
      vedette: fermees[0] || ouvertes[0],
      statut: fermees.length > 0 ? `Prochaine ${tempsRestant(fermees[0].ouverture).toLowerCase()}` : 'Tout est ouvert',
      // pour trier les cartes : d'abord ceux qui ont une capsule bientôt ouverte
      tri: fermees.length > 0 ? fermees[0].ouverture : Number.MAX_SAFE_INTEGER - ouvertes[0].ouverture,
    };
  });
  personnes.sort((a, b) => a.tri - b.tri);

  const amiAffiche = personnes.find((p) => p.id === amiOuvert);

  if (lettreLue) {
    return (
      <LettreOuverte
        capsule={lettreLue}
        auteur={lettreLue.nom}
        onFermer={() => setLettreLue(null)}
        // On ne peut répondre qu'à une lettre qui nous est adressée (vérifié dans LettreOuverte)
        onRepondre={(l) => onRepondreLettre({ id: l.id, auteurId: l.auteurId, nom: l.nom })}
        // Dans le fil, mes propres lettres peuvent être supprimées
        onSupprimer={supprimerCapsule}
      />
    );
  }

  if (amiAffiche) {
    return (
      <CapsulesAmi
        personne={amiAffiche}
        flou={flou}
        onRetour={() => setAmiOuvert(null)}
        onLire={setLettreLue}
      />
    );
  }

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
            texte={`Capsules · ${partagees.length}`}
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
            {/* Des demandes d'amis en attente : on le signale */}
            {demandesRecues.length > 0 && (
              <Pressable onPress={onAjouter} style={({ pressed }) => pressed && styles.appui}>
                <View style={styles.creerGroupe}>
                  <Ionicons name="person-add" size={22} color="#7D4CF0" />
                  <Text style={styles.texteCreerGroupe}>
                    {demandesRecues.length} demande{demandesRecues.length > 1 ? 's' : ''} d’ami en attente
                  </Text>
                </View>
              </Pressable>
            )}
            {personnes.length === 0 && (
              <Text style={styles.vide}>Aucune capsule pour l’instant. Ajoute des amis pour voir les leurs !</Text>
            )}
            {personnes.map((p) => (
              <CartePersonne key={p.id} personne={p} flou={flou} onOuvrir={() => setAmiOuvert(p.id)} />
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
              {g.image ? (
                <ImageFond uri={g.image} style={styles.imageGroupe} rayon={16} />
              ) : (
                <View style={[styles.imageGroupe, styles.imageGroupeVide]}>
                  <Ionicons name="people" size={24} color="#7D4CF0" />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.nomGroupe}>{g.nom}</Text>
                <Text style={styles.infoGroupe}>
                  {g.membres.length} membres · {g.sujet ? '1 sujet en cours' : 'aucun sujet en cours'}
                </Text>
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
  imageGroupeVide: {
    borderRadius: 16,
    backgroundColor: '#E4DCFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  vide: {
    fontSize: 15,
    color: '#5B5675',
    textAlign: 'center',
    marginTop: 20,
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
