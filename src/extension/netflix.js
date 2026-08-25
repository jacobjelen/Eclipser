const ROW_SELECTOR = '[data-uia^="carousel-row-section-"]'

const ROW_TITLE_PATTERNS = {
  continueWatching: [
    'continue watching',
    'continuar a assistir',
    'continua a guardare',
    'doorgaan met kijken',
    'izlemeye devam et',
    'pokračovat ve sledování',
    'seguir viendo',
    'weiterschauen',
    'oglądaj dalej',
    '視聴中',
  ],
  myList: [
    'my list',
    'la mia lista',
    'ma liste',
    'meine liste',
    'mi lista',
    'mijn lijst',
    'minha lista',
    'moja lista',
    'můj seznam',
    'listem',
    'マイリスト',
  ],
  recentlyAdded: [
    'recently added',
    'adicionados recentemente',
    'aggiunti di recente',
    'añadidos recientemente',
    'kürzlich hinzugefügt',
    'nedávno přidané',
    'onlangs toegevoegd',
    'ostatnio dodane',
    'yakın zamanda eklenenler',
    '最近追加',
  ],
}

function normalizeRowTitle(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase()
}

export function classifyNetflixRowTitle(value) {
  const title = normalizeRowTitle(value)
  for (const [group, patterns] of Object.entries(ROW_TITLE_PATTERNS)) {
    if (patterns.some((pattern) => title.includes(normalizeRowTitle(pattern)))) return group
  }
  return 'recommendations'
}

export function annotateNetflixRows(root = document) {
  const rows = [...root.querySelectorAll(ROW_SELECTOR)]
  for (const row of rows) {
    const heading = row.querySelector('h1, h2, h3, [role="heading"]')
    const group = classifyNetflixRowTitle(heading?.textContent)
    if (row.dataset.eclipserNetflixRow !== group) row.dataset.eclipserNetflixRow = group
  }

  const skeletonRows = [...root.querySelectorAll('[data-uia^="carousel-row-skeleton-"]')]
    .map((element) => element.closest('section'))
    .filter(Boolean)
  for (const row of skeletonRows) row.dataset.eclipserNetflixRow = 'recommendations'

  return new Set([...rows, ...skeletonRows]).size
}
