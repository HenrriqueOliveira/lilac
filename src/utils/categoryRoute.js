const CATEGORY_BY_ID = {
  1: 'oculos',
  2: 'bolsas',
  3: 'calcados',
  4: 'camisetas',
};

const CATEGORY_BY_NAME = {
  oculos: 'oculos',
  'óculos': 'oculos',
  bolsa: 'bolsas',
  bolsas: 'bolsas',
  calcado: 'calcados',
  calcados: 'calcados',
  'calçado': 'calcados',
  'calçados': 'calcados',
  sapato: 'calcados',
  sapatos: 'calcados',
  camiseta: 'camisetas',
  camisetas: 'camisetas',
  roupas: 'camisetas',
  roupa: 'camisetas',
  calca: 'camisetas',
  calcas: 'camisetas',
  'calça': 'camisetas',
  'calças': 'camisetas',
  jaqueta: 'camisetas',
  jaquetas: 'camisetas',
};

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function getCategorySlug(input, fallback = 'camisetas') {
  if (input === null || input === undefined || input === '') return fallback;

  const asNumber = Number(input);
  if (Number.isFinite(asNumber) && CATEGORY_BY_ID[asNumber]) {
    return CATEGORY_BY_ID[asNumber];
  }

  const normalized = normalizeText(input);
  return CATEGORY_BY_NAME[normalized] || fallback;
}

export function buildCategoryUrl(categoryInput, extraParams = {}) {
  const slug = getCategorySlug(categoryInput);
  const params = new URLSearchParams();
  params.set('categoria', slug);

  Object.entries(extraParams).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') return;
    params.set(key, String(value));
  });

  return `/categoria?${params.toString()}`;
}
