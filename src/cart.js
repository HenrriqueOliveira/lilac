import { saveCart, loadCart } from './utils/storage.js';
let cartState = [];
export function initCart() {
  cartState = loadCart();
  return cartState;
}
export function getCart() {
  return [...cartState];
}
export function addItem(product) {
  const existingItem = cartState.find(item => item.id === product.id);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cartState.push({
      id: product.id,
      nome: product.nome,
      preco: product.preco,
      imagem: product.imagem,
      categoria: product.categoria,
      quantity: 1
    });
  }
  
  saveCart(cartState);
  return existingItem || cartState[cartState.length - 1];
}
export function removeItem(productId) {
  const initialLength = cartState.length;
  cartState = cartState.filter(item => item.id !== productId);
  
  if (cartState.length !== initialLength) {
    saveCart(cartState);
    return true;
  }
  
  return false;
}
export function updateQuantity(productId, quantity) {
  const item = cartState.find(item => item.id === productId);
  
  if (!item) {
    return false;
  }
  
  if (quantity <= 0) {
    return removeItem(productId);
  }
  
  item.quantity = quantity;
  saveCart(cartState);
  return true;
}
export function incrementQuantity(productId) {
  const item = cartState.find(item => item.id === productId);
  
  if (!item) {
    return false;
  }
  
  item.quantity += 1;
  saveCart(cartState);
  return true;
}
export function decrementQuantity(productId) {
  const item = cartState.find(item => item.id === productId);
  
  if (!item) {
    return false;
  }
  
  if (item.quantity <= 1) {
    return removeItem(productId);
  }
  
  item.quantity -= 1;
  saveCart(cartState);
  return true;
}
export function clearCart() {
  cartState = [];
  saveCart(cartState);
  return true;
}
export function getTotalItems() {
  return cartState.reduce((total, item) => total + item.quantity, 0);
}
export function getTotalPrice() {
  return cartState.reduce((total, item) => total + (item.preco * item.quantity), 0);
}
export function isInCart(productId) {
  return cartState.some(item => item.id === productId);
}
export function getItemQuantity(productId) {
  const item = cartState.find(item => item.id === productId);
  return item ? item.quantity : 0;
}
