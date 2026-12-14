// La "Question du moment" : un sujet partagé avec tous tes amis.
// Tout le monde y répond avec une capsule, et toutes les réponses
// se révèlent ensemble le dimanche soir. Une nouvelle question chaque semaine.

const QUESTIONS = [
  'Quel film t’a le plus marqué ?',
  'Où te vois-tu dans un an ?',
  'Quelle chanson te rappelle cette année ?',
  'Quel souvenir voudrais-tu revivre ?',
  'Qu’est-ce qui te rend fier en ce moment ?',
  'Quel conseil donnerais-tu à ton futur toi ?',
  'Qui compte le plus pour toi aujourd’hui ?',
];

const SEMAINE = 7 * 24 * 60 * 60 * 1000;

// Le prochain dimanche à 20 h (moment de la révélation)
function prochainDimanche20h() {
  const d = new Date();
  const joursAvantDimanche = (7 - d.getDay()) % 7; // getDay() : 0 = dimanche
  d.setDate(d.getDate() + joursAvantDimanche);
  d.setHours(20, 0, 0, 0);
  if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 7); // déjà passé → dimanche suivant
  return d.getTime();
}

export function questionDeLaSemaine() {
  const numeroSemaine = Math.floor(Date.now() / SEMAINE); // change chaque semaine
  return {
    id: `q${numeroSemaine}`,
    question: QUESTIONS[numeroSemaine % QUESTIONS.length],
    revelation: prochainDimanche20h(),
    // Fausses données : les amis qui ont déjà répondu (identifiants de donnees/amis.js)
    ontRepondu: ['1', '3', '4', '5', '7', '9', '12', '15', '18'],
  };
}
