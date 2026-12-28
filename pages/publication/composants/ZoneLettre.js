import { useState } from 'react';
import { StyleSheet, Text, View, Pressable, TextInput, Keyboard } from 'react-native';
import { POLICE_MANUSCRITE } from './policeManuscrite';
import PourQui from './PourQui';
import { formaterDate } from '../../../utils/dates';
import { useDonnees } from '../../../utils/donnees';

const DUREES_LETTRE = ['1 mois', '6 mois', '1 an'];
const MAX = 2000;

// Petit bouton arrondi réutilisé pour "Pour" et pour les durées
function Pastille({ label, actif, onPress, large }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.pastille, large && { flex: 1 }, actif && styles.pastilleActive]}
    >
      <Text style={[styles.textePastille, actif && styles.textePastilleActive]}>{label}</Text>
    </Pressable>
  );
}

export default function ZoneLettre({
  texte, onChangeTexte, titre, onChangeTitre, pour, onChangePour, destinataires, onChangeDestinataires, duree, onChangeDuree,
  clavierOuvert, destinataireFixe,
}) {
  const { amis } = useDonnees();

  // Le début de lettre proposé dépend de à qui on écrit
  const noms = (destinataires || [])
    .map((id) => amis.find((a) => a.id === id))
    .filter(Boolean)
    .map((a) => a.nom);
  let debut = 'Cher moi du futur,';
  if (destinataireFixe) debut = `Cher ${destinataireFixe},`;
  else if (pour !== 'Moi' && noms.length === 1) debut = `Cher ${noms[0]},`;
  else if (pour !== 'Moi' && noms.length === 2) debut = `Chers ${noms[0]} et ${noms[1]},`;
  else if (pour !== 'Moi' && noms.length > 2) debut = 'Chers amis,';
  else if (pour !== 'Moi') debut = 'Cher ami,'; // personne n'est encore choisi

  // true pendant qu'on écrit (le clavier est ouvert)
  const [enEcriture, setEnEcriture] = useState(false);

  return (
    <View style={styles.zone}>
      {/* Pour qui (caché pendant qu'on écrit, pour laisser la place à la feuille) */}
      {/* Réponse à une lettre : le destinataire est imposé, on n'affiche pas le choix */}
      {!clavierOuvert && !destinataireFixe && (
        <PourQui
          pour={pour}
          onChangePour={onChangePour}
          destinataires={destinataires}
          onChangeDestinataires={onChangeDestinataires}
        />
      )}

      {/* La feuille de papier */}
      <View style={styles.feuille}>
        <View style={styles.enteteFeuille}>
          <Text style={styles.dateEcriture}>ÉCRITE LE {formaterDate(Date.now()).toUpperCase()}</Text>
          {/* Bouton pour fermer le clavier quand on a fini d'écrire */}
          {enEcriture && (
            <Pressable onPress={() => Keyboard.dismiss()} style={styles.ok} hitSlop={8}>
              <Text style={styles.texteOk}>OK</Text>
            </Pressable>
          )}
        </View>
        {/* Le titre (facultatif) */}
        <TextInput
          style={styles.champTitre}
          value={titre}
          onChangeText={onChangeTitre}
          placeholder="Un titre (facultatif)"
          placeholderTextColor="#C8B49F"
          maxLength={60}
          returnKeyType="next"
          onFocus={() => setEnEcriture(true)}
          onBlur={() => setEnEcriture(false)}
        />
        <TextInput
          style={styles.champ}
          value={texte}
          onChangeText={onChangeTexte}
          placeholder={debut}
          placeholderTextColor="#B9A48E"
          multiline
          textAlignVertical="top"
          maxLength={MAX}
          onFocus={() => setEnEcriture(true)}
          onBlur={() => setEnEcriture(false)}
        />
        <Text style={styles.compteur}>{texte.length} / {MAX}</Text>
      </View>

      {/* Quand elle s'ouvrira (caché pendant qu'on écrit) */}
      {!clavierOuvert && (
      <View style={{ gap: 10 }}>
        <Text style={styles.label}>Elle s’ouvrira dans</Text>
        <View style={styles.ligne}>
          {DUREES_LETTRE.map((d) => (
            <Pastille key={d} label={d} large actif={duree === d} onPress={() => onChangeDuree(d)} />
          ))}
        </View>
      </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  zone: {
    flex: 1,
    gap: 16,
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
    alignItems: 'center',
  },
  pastilleActive: {
    backgroundColor: '#1E1B4B',
    borderColor: '#1E1B4B',
  },
  textePastille: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1E1B4B',
  },
  textePastilleActive: {
    color: '#fff',
    fontWeight: '600',
  },
  feuille: {
    flex: 1,
    borderRadius: 26,
    backgroundColor: '#fff',
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 12,
    boxShadow: '0 10px 26px rgba(110, 79, 232, 0.14)',
  },
  enteteFeuille: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 28,
  },
  ok: {
    paddingHorizontal: 14,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#6E4FE8',
    justifyContent: 'center',
  },
  texteOk: {
    fontSize: 13,
    fontWeight: '700',
    color: '#fff',
  },
  dateEcriture: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: '#8A6F55',
  },
  champTitre: {
    marginTop: 8,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(138, 111, 85, 0.25)',
    fontSize: 18,
    fontWeight: '700',
    color: '#3B2E25',
  },
  champ: {
    flex: 1,
    marginTop: 10,
    fontFamily: 'Apple Chancery, cursive',
    fontSize: 20,
    lineHeight: 32,
    color: '#3B2E25',
  },
  compteur: {
    alignSelf: 'flex-end',
    fontSize: 12,
    color: '#8A6F55',
  },
});
