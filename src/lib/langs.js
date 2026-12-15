// Caption languages. Beta = AI quality is weaker, so we show the English meaning too.
export const LANGS = [
  { id: 'english', label: 'English', short: 'EN', beta: false },
  { id: 'pidgin', label: 'Pidgin', short: 'PCM', beta: false },
  { id: 'yoruba', label: 'Yorùbá', short: 'YO', beta: true },
  { id: 'hausa', label: 'Hausa', short: 'HA', beta: true },
  { id: 'igbo', label: 'Igbo', short: 'IG', beta: true },
]

export const langOf = id => LANGS.find(l => l.id === id) || LANGS[0]
