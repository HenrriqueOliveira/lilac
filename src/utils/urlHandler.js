function parseListParam(value) {
  if (!value) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatListParam(values = []) {
  return [...new Set(values.map((item) => String(item).trim()).filter(Boolean))].join(',');
}

export function getCategoryFromUrl(defaultCategory = 'camisetas') {
  const params = new URLSearchParams(window.location.search);
  return params.get('categoria') || defaultCategory;
}

export function getFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);

  return {
    categoria: params.get('categoria') || 'camisetas',
    tamanho: parseListParam(params.get('tamanho')).map((item) => item.toUpperCase()),
    cor: parseListParam(params.get('cor')).map((item) => item.toLowerCase()),
    material: parseListParam(params.get('material')).map((item) => item.toLowerCase()),
    preco_min: params.get('preco_min') ? Number(params.get('preco_min')) : null,
    preco_max: params.get('preco_max') ? Number(params.get('preco_max')) : null,
    sort: params.get('sort') || 'popular',
  };
}

export function updateUrlFromFilters(filters, { replace = true } = {}) {
  const params = new URLSearchParams(window.location.search);

  const setOrDelete = (key, value) => {
    if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
      params.delete(key);
      return;
    }
    params.set(key, value);
  };

  setOrDelete('categoria', filters.categoria || 'camisetas');
  setOrDelete('tamanho', formatListParam(filters.tamanho || []));
  setOrDelete('cor', formatListParam(filters.cor || []));
  setOrDelete('material', formatListParam(filters.material || []));
  setOrDelete('preco_min', Number.isFinite(filters.preco_min) ? String(filters.preco_min) : '');
  setOrDelete('preco_max', Number.isFinite(filters.preco_max) ? String(filters.preco_max) : '');
  setOrDelete('sort', filters.sort && filters.sort !== 'popular' ? filters.sort : '');

  const nextQuery = params.toString();
  const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}`;

  if (replace) {
    window.history.replaceState({}, '', nextUrl);
  } else {
    window.history.pushState({}, '', nextUrl);
  }
}
