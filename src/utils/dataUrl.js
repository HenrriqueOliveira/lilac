function normalizeBaseUrl(baseUrl = '/') {
  if (!baseUrl) return '/';
  return baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
}

export function getDataUrl(fileName) {
  const baseUrl = normalizeBaseUrl(import.meta.env.BASE_URL || '/');
  return `${baseUrl}data/${fileName}`;
}
