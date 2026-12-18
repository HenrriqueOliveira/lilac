import $ from 'jquery';
import { createTopBar, initTopBar } from '../components/TopBar.js';
import { createHeader, initHeader, updateHeaderCartCount } from '../components/Header.js';
import { createNavbar, initNavbar } from '../components/Navbar.js';
import { createFooter, initFooter } from '../components/Footer.js';
import * as Cart from '../cart.js';
import { escapeHtml, sanitizeImageSrc, toSafeNumber } from '../utils/sanitize.js';
import { fetchCepData, formatCepAddress, formatCepInput } from '../utils/cepService.js';
import '../styles/main.css';

function formatPrice(price) {
  return `R$ ${price.toFixed(2).replace('.', ',')}`;
}

function discountedPrice(price, discount = 20) {
  return price * (1 - discount / 100);
}

function renderBagItem(item) {
  const unitPrice = discountedPrice(toSafeNumber(item.preco, 0));
  const quantity = toSafeNumber(item.quantity, 1);
  const total = unitPrice * quantity;
  const itemId = toSafeNumber(item.id, 0);
  const itemImage = sanitizeImageSrc(item.imagem);
  const itemName = escapeHtml(item.nome);

  return `
    <article class="py-4 border-b border-brand-soft" data-id="${itemId}">
      <div class="md:hidden flex items-start gap-4">
        <div class="w-[92px] h-[92px] rounded-xl overflow-hidden bg-brand-soft/40 shrink-0">
          <img src="${itemImage}" alt="${itemName}" class="w-full h-full object-cover" />
        </div>

        <div class="flex-1 min-w-0">
          <h3 class="font-brand text-brand-purple font-semibold text-lg leading-tight line-clamp-2">${itemName}</h3>
          <p class="mt-1 text-sm font-brand text-gray-500">Tamanho: G</p>

          <div class="mt-3 grid grid-cols-2 gap-4 font-brand">
            <div>
              <p class="text-xs text-gray-500">Preço Unitário:</p>
              <p class="text-[22px] leading-none font-bold text-brand-purple">${formatPrice(unitPrice)}</p>
            </div>
            <div class="text-right">
              <p class="text-xs text-gray-500">Total</p>
              <p class="text-[22px] leading-none font-bold text-brand-purple">${formatPrice(total)}</p>
            </div>
          </div>

          <div class="mt-3 flex items-center gap-2">
            <div class="h-10 bg-brand-soft rounded-full px-2 flex items-center justify-center gap-2 flex-1">
              <button class="bag-qty-decrease w-8 h-8 rounded-full bg-white text-brand-purple" data-id="${itemId}" aria-label="Diminuir"><i class="fas fa-minus"></i></button>
              <span class="w-8 text-center font-brand text-brand-purple text-base font-bold">${quantity}</span>
              <button class="bag-qty-increase w-8 h-8 rounded-full bg-white text-brand-purple" data-id="${itemId}" aria-label="Aumentar"><i class="fas fa-plus"></i></button>
            </div>
            <button class="bag-remove-item text-xs font-brand text-gray-400 underline" data-id="${itemId}">Remover</button>
          </div>
        </div>
      </div>

      <div class="hidden md:grid md:grid-cols-[96px_1fr_120px_120px] lg:grid-cols-[96px_1fr_140px_140px] gap-4 items-center">
        <div class="w-full md:w-[96px] flex justify-center md:justify-start">
          <div class="w-[92px] h-[92px] rounded-xl overflow-hidden bg-brand-soft/40 shrink-0">
            <img src="${itemImage}" alt="${itemName}" class="w-full h-full object-cover" />
          </div>
        </div>

        <div class="flex-1 min-w-0">
          <h3 class="font-brand text-brand-purple font-semibold text-base md:text-lg leading-tight line-clamp-2">${itemName}</h3>
          <p class="mt-1 text-sm font-brand text-gray-500">Tamanho: G</p>
        </div>

        <div class="font-brand text-left">
          <p class="text-xs text-gray-500">Preço Unitário:</p>
          <p class="text-base md:text-lg font-bold text-brand-purple">${formatPrice(unitPrice)}</p>
        </div>

        <div class="font-brand text-left">
          <p class="text-xs text-gray-500">Total</p>
          <p class="text-base md:text-lg font-bold text-brand-purple">${formatPrice(total)}</p>
        </div>
      </div>

      <div class="hidden md:flex mt-3 md:items-center md:justify-end gap-4">
        <div class="h-10 bg-brand-soft rounded-full px-2 flex items-center justify-center gap-2 w-auto">
          <button class="bag-qty-decrease w-9 h-9 rounded-full bg-white text-brand-purple" data-id="${itemId}" aria-label="Diminuir"><i class="fas fa-minus"></i></button>
          <span class="w-8 text-center font-brand text-brand-purple text-base font-bold">${quantity}</span>
          <button class="bag-qty-increase w-9 h-9 rounded-full bg-white text-brand-purple" data-id="${itemId}" aria-label="Aumentar"><i class="fas fa-plus"></i></button>
        </div>

        <button class="bag-remove-item text-xs font-brand text-gray-500" data-id="${itemId}">Remover</button>
      </div>
    </article>
  `;
}

function renderSummary(items) {
  const subtotal = items.reduce((acc, item) => acc + discountedPrice(item.preco) * item.quantity, 0);
  const shipping = subtotal > 0 ? 0 : 0;
  const total = subtotal + shipping;
  const installments = subtotal / 12;

  return `
    <div>
      <div class="flex items-center justify-between font-brand text-gray-500 text-xs mb-2">
        <span>Sub-total</span>
        <span class="font-bold text-brand-purple">${formatPrice(subtotal)}</span>
      </div>

      <div class="flex items-center justify-between font-brand text-gray-500 text-xs mb-2">
        <span>Frete</span>
        <span class="font-bold ${shipping === 0 ? 'text-green-600' : 'text-brand-purple'}">${shipping === 0 ? 'Grátis' : formatPrice(shipping)}</span>
      </div>

      <div class="mt-3 border-t border-brand-purple/10 pt-3">
        <div class="flex items-end justify-between">
          <p class="font-brand text-gray-500 text-xs">Total</p>
          <p class="text-[40px] leading-none font-brand font-extrabold text-brand-purple">${formatPrice(total)}</p>
        </div>
        <p class="font-brand text-xs text-gray-500 mt-1">12x de ${formatPrice(installments)} sem juros</p>
      </div>

      <button id="bagCheckout" class="mt-5 w-full h-12 rounded-full bg-brand-purple text-white font-brand font-bold text-lg ${!items.length ? 'opacity-50 cursor-not-allowed' : ''}" ${!items.length ? 'disabled' : ''}>Finalizar compra</button>
    </div>
  `;
}

function updateBagPage() {
  const items = Cart.getCart();
  const totalItems = Cart.getTotalItems();
  updateHeaderCartCount(Cart.getTotalItems());
  $('#bagItemsCount').text(totalItems === 1 ? '1 item' : `${totalItems} itens`);

  if (!items.length) {
    $('#bagItemsList').html(`
      <div class="text-center py-14 md:py-16 bg-white border border-brand-soft rounded-2xl">
        <i class="fas fa-shopping-bag text-5xl text-brand-purple/30"></i>
        <h3 class="mt-4 text-2xl font-brand font-extrabold text-brand-purple">Sua sacola está vazia</h3>
        <p class="mt-2 text-gray-500 font-brand">Adicione produtos para continuar seu pedido.</p>
        <a href="/" class="inline-block mt-5 h-11 px-8 rounded-full bg-brand-purple text-white font-brand font-bold leading-[44px]">Voltar para vitrine</a>
      </div>
    `);
    $('#bagActions').addClass('hidden');
    $('#bagItemsCount').text('0 itens');
  } else {
    $('#bagItemsList').html(items.map(renderBagItem).join(''));
    $('#bagActions').removeClass('hidden');
  }

  $('#bagSummary').html(renderSummary(items));
}

$(document).ready(() => {
  $('body').prepend(createTopBar());
  $('#headerContainer').html(createHeader());
  $('#headerContainer').after(createNavbar({ context: 'page' }));
  $('#footerContainer').html(createFooter());

  initTopBar();
  initHeader();
  initNavbar();
  initFooter();

  Cart.initCart();
  updateBagPage();

  $(document).on('click', '.bag-qty-increase', function () {
    Cart.incrementQuantity(Number($(this).data('id')));
    updateBagPage();
  });

  $(document).on('click', '.bag-qty-decrease', function () {
    Cart.decrementQuantity(Number($(this).data('id')));
    updateBagPage();
  });

  $(document).on('click', '.bag-remove-item', function () {
    Cart.removeItem(Number($(this).data('id')));
    updateBagPage();
  });

  $('#bagClearAll').on('click', () => {
    Cart.clearCart();
    updateBagPage();
  });

  $('#bagKeepBuying').on('click', () => {
    window.location.href = '/';
  });

  $(document).on('click', '#bagCheckout', () => {
    if (!Cart.getTotalItems()) {
      alert('Sua sacola está vazia!');
      return;
    }

    alert('Checkout iniciado!');
  });

  $(document).on('input', '#bagFreightZipInput', function () {
    $(this).val(formatCepInput($(this).val()));
  });

  $(document).on('click', '#bagFreightCalculateBtn', async () => {
    const cep = $('#bagFreightZipInput').val();

    if (!cep) {
      alert('Informe um CEP válido para calcular o frete.');
      return;
    }

    $('#bagFreightAddressInfo').text('Consultando CEP...');
    $('#bagFreightOptionsPanel').removeClass('hidden');

    const lookup = await fetchCepData(cep);
    if (!lookup.ok) {
      $('#bagFreightAddressInfo').text(lookup.error);
      return;
    }

    $('#bagFreightAddressInfo').text(formatCepAddress(lookup.data));
  });

  $(document).on('click', '#bagCloseFreightOptions', () => {
    $('#bagFreightOptionsPanel').addClass('hidden');
  });
});
