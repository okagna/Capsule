import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Section from './composants/Section';
import LigneReglage from './composants/LigneReglage';
import MonCompte from './rubriques/MonCompte';
import MonProfil from './rubriques/MonProfil';
import Confidentialite from './rubriques/Confidentialite';
import Notifications from './rubriques/Notifications';
import MesCapsulesReglages from './rubriques/MesCapsulesReglages';
import Stockage from './rubriques/Stockage';
import Aide from './rubriques/Aide';
import APropos from './rubriques/APropos';
import ChangerEmail from './ecrans/ChangerEmail';
import ChangerMotDePasse from './ecrans/ChangerMotDePasse';
import SupprimerCompte from './ecrans/SupprimerCompte';
import Bloques from './ecrans/Bloques';
import CapsulesFiltrees from './ecrans/CapsulesFiltrees';
import FAQ from './ecrans/FAQ';
import FormulaireSupport from './ecrans/FormulaireSupport';
import TextePage from './ecrans/TextePage';
import MesGroupes from '../profil/MesGroupes';
import { VERSION } from '../../config';

// Les 8 rubriques du menu principal
const RUBRIQUES = [
  { cle: 'compte', label: 'Mon compte', aide: 'E-mail, mot de passe, déconnexion', icone: 'key-outline' },
  { cle: 'profil', label: 'Mon profil', aide: 'Photo, nom, pseudo, bio', icone: 'person-circle-outline' },
  { cle: 'confidentialite', label: 'Confidentialité et sécurité', aide: 'Visibilité, accès, utilisateurs bloqués', icone: 'shield-checkmark-outline' },
  { cle: 'notifications', label: 'Notifications', aide: 'Choisis ce qui te prévient', icone: 'notifications-outline' },
  { cle: 'capsules', label: 'Mes capsules', aide: 'Privées, collectives, programmées', icone: 'hourglass-outline' },
  { cle: 'stockage', label: 'Stockage', aide: 'Espace utilisé sur 2 Go', icone: 'cloud-outline' },
  { cle: 'aide', label: 'Aide et assistance', aide: 'FAQ, support, signalements', icone: 'help-buoy-outline' },
  { cle: 'apropos', label: 'À propos de Capsule', aide: 'Conditions, confidentialité, version', icone: 'information-circle-outline' },
];

// Le menu Paramètres et tous ses sous-écrans.
// La navigation est une PILE : aller() ajoute un écran par-dessus, retour() enlève le dernier.
export default function Parametres({
  moi, reglages, onChanger, onRetour, onModifierProfil, onVoirProfil, onMonQRCode,
  onOuvrirGroupe, onCreerGroupe, profil, email, utilisateur,
}) {
  const [pile, setPile] = useState([{ ecran: 'menu' }]);
  const actuel = pile[pile.length - 1];

  const aller = (ecran, params = {}) => setPile([...pile, { ecran, ...params }]);
  const retour = () => (pile.length > 1 ? setPile(pile.slice(0, -1)) : onRetour());

  // Ce que chaque écran reçoit
  const commun = { moi, reglages, onChanger, aller, retour, profil, email, utilisateur };

  switch (actuel.ecran) {
    case 'compte': return <MonCompte {...commun} />;
    case 'email': return <ChangerEmail {...commun} />;
    case 'motdepasse': return <ChangerMotDePasse {...commun} />;
    case 'supprimer': return <SupprimerCompte {...commun} />;
    case 'profil': return <MonProfil {...commun} onModifierProfil={onModifierProfil} onVoirProfil={onVoirProfil} onMonQRCode={onMonQRCode} />;
    case 'confidentialite': return <Confidentialite {...commun} />;
    case 'bloques': return <Bloques {...commun} />;
    case 'notifications': return <Notifications {...commun} />;
    case 'capsules': return <MesCapsulesReglages {...commun} />;
    case 'liste': return <CapsulesFiltrees {...commun} filtre={actuel.filtre} />;
    case 'groupes': return <MesGroupes onRetour={retour} onOuvrirGroupe={onOuvrirGroupe} onCreerGroupe={onCreerGroupe} />;
    case 'stockage': return <Stockage {...commun} />;
    case 'aide': return <Aide {...commun} />;
    case 'faq': return <FAQ {...commun} />;
    case 'formulaire': return <FormulaireSupport {...commun} type={actuel.type} />;
    case 'apropos': return <APropos {...commun} />;
    case 'texte': return <TextePage {...commun} page={actuel.page} />;
    default: break;
  }

  // --- Le menu principal ---
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contenu} showsVerticalScrollIndicator={false}>
      <View style={styles.entete}>
        <Pressable onPress={onRetour} style={styles.retour} hitSlop={10} accessibilityLabel="Retour">
          <Ionicons name="chevron-back" size={22} color="#1E1B4B" />
        </Pressable>
        <Text style={styles.titre}>Paramètres</Text>
      </View>

      {/* Carte de profil : raccourci vers « Mon profil » */}
      <Pressable onPress={() => aller('profil')} style={({ pressed }) => [styles.profil, pressed && styles.appui]}>
        <View style={styles.avatar}>
          {profil?.photo ? (
            <Image source={{ uri: profil.photo }} style={styles.avatarPhoto} />
          ) : (
            <Ionicons name="person" size={28} color="#3A2E7A" />
          )}
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={styles.nom}>{profil ? `@${profil.pseudo}` : 'Chargement…'}</Text>
          <Text style={styles.email} numberOfLines={1}>{email}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#5B5675" />
      </Pressable>

      <Section titre="Réglages">
        {RUBRIQUES.map((r, i) => (
          <LigneReglage
            key={r.cle}
            premiere={i === 0}
            icone={r.icone}
            label={r.label}
            aide={r.aide}
            onPress={() => aller(r.cle)}
          />
        ))}
      </Section>

      <Text style={styles.version}>Capsule · version {VERSION}</Text>
    </ScrollView>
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
  titre: { fontSize: 28, fontWeight: 'bold', color: '#1E1B4B' },
  profil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 24,
    backgroundColor: '#fff',
  },
  appui: { opacity: 0.7 },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#D9D0FA',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarPhoto: { width: 60, height: 60, borderRadius: 30 },
  nom: { fontSize: 18, fontWeight: 'bold', color: '#1E1B4B' },
  email: { fontSize: 14, color: '#5B5675' },
  version: { textAlign: 'center', fontSize: 13, color: '#5B5675' },
});
