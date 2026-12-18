/**
 * Módulo de Storage - Gerenciamento de LocalStorage
 * Simula a persistência de dados (como cookies) usando LocalStorage
 */

const STORAGE_KEY = 'ecommerce_cart';

/**
 * Salvar carrinho no localStorage
 * @param {Array} cart - Array de itens do carrinho
 * @returns {boolean} - Sucesso da operação
 */
export function saveCart(cart) {
  try {
    const serializedCart = JSON.stringify(cart);
    localStorage.setItem(STORAGE_KEY, serializedCart);
    return true;
  } catch (error) {
    console.error('Erro ao salvar carrinho no localStorage:', error);
    return false;
  }
}

/**
 * Recuperar carrinho do localStorage
 * @returns {Array} - Array de itens do carrinho
 */
export function loadCart() {
  try {
    const serializedCart = localStorage.getItem(STORAGE_KEY);
    
    if (serializedCart === null) {
      return [];
    }
    
    return JSON.parse(serializedCart);
  } catch (error) {
    console.error('Erro ao carregar carrinho do localStorage:', error);
    return [];
  }
}

/**
 * Limpar carrinho do localStorage
 * @returns {boolean} - Sucesso da operação
 */
export function clearCart() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Erro ao limpar carrinho do localStorage:', error);
    return false;
  }
}

/**
 * Verificar se o carrinho tem itens
 * @returns {boolean}
 */
export function hasItems() {
  const cart = loadCart();
  return cart.length > 0;
}

/**
 * Obter número total de itens no carrinho
 * @returns {number}
 */
export function getTotalItems() {
  const cart = loadCart();
  return cart.reduce((total, item) => total + item.quantity, 0);
}
