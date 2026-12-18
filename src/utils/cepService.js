function onlyDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

export function formatCepInput(value) {
  const digits = onlyDigits(value).slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export function normalizeCep(value) {
  return onlyDigits(value).slice(0, 8);
}

export function isValidCep(value) {
  return normalizeCep(value).length === 8;
}

export async function fetchCepData(cepInput) {
  const cep = normalizeCep(cepInput);

  if (cep.length !== 8) {
    return { ok: false, error: 'CEP inválido.' };
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

    if (!response.ok) {
      return { ok: false, error: 'Não foi possível consultar o CEP agora.' };
    }

    const data = await response.json();

    if (data.erro) {
      return { ok: false, error: 'CEP não encontrado.' };
    }

    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: 'Erro ao consultar o CEP. Tente novamente.' };
  }
}

export function formatCepAddress(data) {
  const logradouro = String(data?.logradouro || '').trim();
  const bairro = String(data?.bairro || '').trim();
  const localidade = String(data?.localidade || '').trim();
  const uf = String(data?.uf || '').trim();

  const firstPart = [logradouro, bairro].filter(Boolean).join(' - ');
  const secondPart = [localidade, uf].filter(Boolean).join('/');

  if (firstPart && secondPart) return `${firstPart} • ${secondPart}`;
  if (firstPart) return firstPart;
  return secondPart || 'Endereço localizado.';
}
