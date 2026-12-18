import $ from 'jquery';
import { createTopBar, initTopBar } from './components/TopBar.js';
import { createHeader, initHeader, updateHeaderCartCount } from './components/Header.js';
import { createNavbar, initNavbar } from './components/Navbar.js';
import { createBannerCarousel, initBannerCarousel } from './components/BannerCarousel.js';
import { createInfoSection, initInfoSection } from './components/InfoSection.js';
import { createPromoBanner, initPromoBanner } from './components/PromoBanner.js';
import { createFooter, initFooter } from './components/Footer.js';
import { createCategoryGrid, initCategoryGrid } from './components/CategoryGrid.js';
import { createFeaturedSection, initFeaturedSection } from './components/FeaturedSection.js';
import { createMostSoldSection, initMostSoldSection } from './components/MostSoldSection.js';
import { createNewsletter, initNewsletter } from './components/Newsletter.js';
import { renderProducts, createProductSkeleton } from './components/productCard.js';
import { renderCartItems, createCartSummary } from './components/cartItem.js';
import { buildCategoryUrl } from './utils/categoryRoute.js';
import { getDataUrl } from './utils/dataUrl.js';
import * as Cart from './cart.js';
import './styles/main.css';
let allProducts = [];
let launchProducts = [];
let currentFilter = 'todos';
$(document).ready(() => {
  $('body').prepend(createTopBar());
  $('#headerContainer').html(createHeader());
  $('#bannerContainer').html(createBannerCarousel());
  $('.banner-carousel-wrapper').prepend(createNavbar({ context: 'home' }));
  $('#bannerContainer').after(createInfoSection());
  $('.info-section').after(createPromoBanner());
  $('#destaques').after(createCategoryGrid());
  $('#lancamentos').after(createFeaturedSection());
  $('#featuredSection').after(createMostSoldSection());
  $('#mostSoldSection').after(createNewsletter());
  
  $('#footerContainer').html(createFooter());
  initTopBar();
  initHeader();
  initNavbar();
  initBannerCarousel();
  initInfoSection();
  initPromoBanner();
  initCategoryGrid();
  initFeaturedSection();
  initMostSoldSection();
  initNewsletter();
  initFooter();
  Cart.initCart();
  loadProducts();
  setupEventListeners();
  updateCartUI();
});
async function loadProducts() {
  try {
    $('#productsGridDestaques').html(createProductSkeleton(8));
    $('#productsGridLancamentos').html(createProductSkeleton(8));
    const [productsResponse, launchesResponse] = await Promise.all([
      fetch(getDataUrl('products.json')),
      fetch(getDataUrl('productLaunch.json'))
    ]);

    if (!productsResponse.ok) {
      throw new Error(`Erro ao carregar products.json: ${productsResponse.status}`);
    }

    if (!launchesResponse.ok) {
      throw new Error(`Erro ao carregar productLaunch.json: ${launchesResponse.status}`);
    }

    allProducts = await productsResponse.json();
    launchProducts = await launchesResponse.json();
    displayProducts(allProducts);
    displayLaunchProducts(launchProducts);
  } catch (error) {
    console.error('❌ Erro ao carregar produtos:', error);
    $('#productsGridDestaques, #productsGridLancamentos').html(`
      <div class="error-message">
        <i class="fas fa-exclamation-triangle"></i>
        <h3>Erro ao carregar produtos</h3>
        <p>${error.message}</p>
        <button class="btn-retry" onclick="window.location.reload()">
          <i class="fas fa-redo"></i> Tentar novamente
        </button>
      </div>
    `);
  }
}
function displayProducts(products) {
  const html = renderProducts(products);
  $('#productsGridDestaques').html(html);
  $('#productsGridDestaques .product-card').each((index, element) => {
    setTimeout(() => {
      $(element).addClass('fade-in');
    }, index * 50);
  });
}
function displayLaunchProducts(products) {
  const html = renderProducts(products);
  $('#productsGridLancamentos').html(html);
  $('#productsGridLancamentos .product-card').each((index, element) => {
    setTimeout(() => {
      $(element).addClass('fade-in');
    }, index * 50);
  });
}
function setupEventListeners() {
  $(document).on('click', '.product-card', handleProductCardClick);
  $(document).on('click', '#cartBtn, #cartIcon, #headerCartIcon', goToBagPage);
  $(document).on('click', '#closeCart, #overlay', closeCart);
  $(document).on('click', '.filter-btn', handleFilterClick);
  $(document).on('click', '.qty-increase', handleIncreaseQuantity);
  $(document).on('click', '.qty-decrease', handleDecreaseQuantity);
  $(document).on('click', '.btn-remove', handleRemoveItem);
  $(document).on('click', '#btnCheckout', handleCheckout);
  $(document).on('click', '#btnClearCart', handleClearCart);
  $(document).on('click', 'a[href^="#"]', handleSmoothScroll);
  $(document).on('click', '.products-carousel-prev, .products-carousel-next', handleProductsCarouselNav);
  $(document).on('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
    }
  });
}
function handleProductsCarouselNav(e) {
  const $button = $(e.currentTarget);
  const target = $button.data('target');
  const $container = $(target);

  if (!$container.length) return;

  const containerWidth = $container.innerWidth();
  const step = window.innerWidth >= 768 ? containerWidth / 2 : containerWidth;
  const direction = $button.hasClass('products-carousel-next') ? 1 : -1;

  $container.stop().animate({
    scrollLeft: $container.scrollLeft() + direction * step,
  }, 300);
}
function handleProductCardClick(e) {
  if ($(e.target).closest('a, button, input, select, textarea').length) {
    return;
  }

  const productId = parseInt($(e.currentTarget).data('id'));
  if (!productId) {
    console.error('Produto não encontrado');
    return;
  }

  window.location.href = `/produto?id=${productId}`;
}
function handleFilterClick(e) {
  const $btn = $(e.currentTarget);
  const category = $btn.data('category');

  if (category && category !== 'todos') {
    window.location.href = buildCategoryUrl(category);
    return;
  }
  $('.filter-btn').each(function() {
    $(this)
      .removeClass('bg-gradient-purple text-white shadow-purple')
      .addClass('bg-white text-gray-700');
  });
  
  $btn
    .addClass('bg-gradient-purple text-white shadow-purple')
    .removeClass('bg-white text-gray-700');
  currentFilter = category;
  
  const filteredProducts = category === 'todos' 
    ? allProducts 
    : allProducts.filter(p => p.categoria === category);
  
  displayProducts(filteredProducts);
  
  console.log(`🔍 Filtro aplicado: ${category}`);
}
function handleIncreaseQuantity(e) {
  const productId = parseInt($(e.currentTarget).data('id'));
  Cart.incrementQuantity(productId);
  updateCartUI();
}
function handleDecreaseQuantity(e) {
  const productId = parseInt($(e.currentTarget).data('id'));
  Cart.decrementQuantity(productId);
  updateCartUI();
}
function handleRemoveItem(e) {
  const productId = parseInt($(e.currentTarget).data('id'));
  
  if (confirm('Deseja remover este item do carrinho?')) {
    Cart.removeItem(productId);
    updateCartUI();
    console.log('🗑️ Item removido do carrinho');
  }
}
function handleClearCart() {
  if (Cart.getTotalItems() === 0) {
    alert('Seu carrinho já está vazio!');
    return;
  }
  
  if (confirm('Deseja limpar todo o carrinho?')) {
    Cart.clearCart();
    updateCartUI();
    console.log('🗑️ Carrinho limpo');
  }
}
function handleCheckout() {
  const totalItems = Cart.getTotalItems();
  const totalPrice = Cart.getTotalPrice();
  
  if (totalItems === 0) {
    alert('Seu carrinho está vazio!');
    return;
  }
  
  alert(
    `🛍️ Checkout\n\n` +
    `Total de itens: ${totalItems}\n` +
    `Valor total: R$ ${totalPrice.toFixed(2).replace('.', ',')}\n\n` +
    `Esta funcionalidade será implementada em breve!`
  );
  
  console.log('💳 Checkout iniciado');
}
function handleSmoothScroll(e) {
  const target = $(e.currentTarget.getAttribute('href'));
  
  if (target.length) {
    e.preventDefault();
    $('html, body').animate({
      scrollTop: target.offset().top - 80
    }, 600);
  }
}
function goToBagPage() {
  window.location.href = '/sacola';
}
function closeCart() {
  $('#cartSidebar').addClass('translate-x-full');
  $('#overlay').addClass('opacity-0 pointer-events-none');
  $('body').css('overflow', 'auto');
}
function updateCartUI() {
  const cart = Cart.getCart();
  const totalItems = Cart.getTotalItems();
  const totalPrice = Cart.getTotalPrice();
  updateHeaderCartCount(totalItems);
  $('#cartItems').html(renderCartItems(cart));
  $('#cartSummary').html(createCartSummary(totalItems, totalPrice));
  if (totalItems === 0) {
    $('#btnCheckout').prop('disabled', true).addClass('opacity-50 cursor-not-allowed');
    $('#btnClearCart').prop('disabled', true).addClass('opacity-50 cursor-not-allowed');
  } else {
    $('#btnCheckout').prop('disabled', false).removeClass('opacity-50 cursor-not-allowed');
    $('#btnClearCart').prop('disabled', false).removeClass('opacity-50 cursor-not-allowed');
  }
}
window.Cart = Cart;
window.updateCartUI = updateCartUI;
