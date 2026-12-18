import $ from 'jquery';
import { createTopBar, initTopBar } from '../components/TopBar.js';
import { createHeader, initHeader, updateHeaderCartCount } from '../components/Header.js';
import { createNavbar, initNavbar } from '../components/Navbar.js';
import { createInfoSection, initInfoSection } from '../components/InfoSection.js';
import { createNewsletter, initNewsletter } from '../components/Newsletter.js';
import { createFooter, initFooter } from '../components/Footer.js';
import { createCategoryHeader, initCategoryHeader } from '../components/CategoryHeader.js';
import { createFilterSection, initFilterSection } from '../components/FilterSection.js';
import { getCategoryFromUrl, getFiltersFromUrl, updateUrlFromFilters } from '../utils/urlHandler.js';
import { getDataUrl } from '../utils/dataUrl.js';
import { debounce } from '../utils/debounce.js';
import { escapeHtml, sanitizeImageSrc, toSafeNumber } from '../utils/sanitize.js';
import * as Cart from '../cart.js';
import '../styles/main.css';

const PAGE_SIZE = 8;
let baseProducts = [];
let filteredProducts = [];
let visibleCount = PAGE_SIZE;

const CATEGORY_CONFIG = {
  camisetas: { label: 'Camisetas', id: 4 },
  calcados: { label: 'Calçados', id: 3 },
  bolsas: { label: 'Bolsas', id: 2 },
  oculos: { label: 'Óculos', id: 1 },
};

function formatPrice(price) {
  return `R$ ${Number(price).toFixed(2).replace('.', ',')}`;
}

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function getDiscountedPrice(product) {
  const discount = Number(product.discount || 20);
  return Number(product.preco) * (1 - discount / 100);
}

function getProductMaterial(product) {
  const explicitMaterial = normalizeText(product.material);
  if (explicitMaterial) return explicitMaterial;

  const text = normalizeText(`${product.nome} ${product.descricao}`);
  if (text.includes('lycra')) return 'lycra';
  if (text.includes('algod') || text.includes('tecido')) return 'tecido';

  return Number(product.id) % 2 === 0 ? 'lycra' : 'tecido';
}

function getCategoryLabel(slug) {
  return CATEGORY_CONFIG[slug]?.label || 'Camisetas';
}

function matchesCategory(product, categorySlug) {
  const target = CATEGORY_CONFIG[categorySlug] || CATEGORY_CONFIG.camisetas;
  return Number(product.categoria) === Number(target.id);
}

function createCategoryProductCard(product) {
  const discount = toSafeNumber(product.discount, 20);
  const discounted = getDiscountedPrice(product);
  const installment = discounted / 3;
  const productId = toSafeNumber(product.id, 0);
  const imageSrc = sanitizeImageSrc(product.imagem);
  const productName = escapeHtml(product.nome);

  return `
    <article class="category-product-card bg-[#f6f3fb] rounded-xl overflow-hidden cursor-pointer transition-all hover:shadow-card" data-id="${productId}">
      <div class="relative">
        <span class="absolute top-2 left-2 bg-white text-brand-purple text-[10px] font-semibold px-2 py-1 rounded-full">${discount}% off</span>
        <img src="${imageSrc}" alt="${productName}" class="w-full aspect-square object-cover" />
      </div>
      <div class="p-3">
        <p class="font-brand text-sm text-gray-500 truncate">${productName}</p>
        <div class="mt-2 flex items-center gap-2 font-brand text-sm">
          <span class="text-gray-400 line-through">${formatPrice(product.preco)}</span>
          <span class="text-brand-purple font-extrabold">${formatPrice(discounted)}</span>
        </div>
        <p class="mt-1 font-brand text-xs text-gray-400">3x de ${formatPrice(installment)} sem juros</p>
      </div>
    </article>
  `;
}

function renderProductsGrid() {
  const productsToShow = filteredProducts.slice(0, visibleCount);
  $('#categoryProductsGrid').html(productsToShow.map(createCategoryProductCard).join(''));

  const hasMore = visibleCount < filteredProducts.length;
  $('#loadMoreWrapper').toggleClass('hidden', !hasMore);
  $('#emptyCategoryState').toggleClass('hidden', filteredProducts.length > 0);
}

function formatTagLabel(type, value) {
  if (type === 'tamanho') return value.toUpperCase();
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function renderActiveFilterTags(filters) {
  const tags = [];

  filters.tamanho.forEach((value) => tags.push({ type: 'tamanho', value }));
  filters.cor.forEach((value) => tags.push({ type: 'cor', value }));
  filters.material.forEach((value) => tags.push({ type: 'material', value }));

  if (!tags.length) {
    $('#activeFilterTags').html('');
    return;
  }

  const html = tags
    .map(
      (tag) => `
      <button type="button" class="remove-active-tag h-9 px-3 rounded-full bg-brand-soft text-brand-purple font-brand text-sm flex items-center gap-2" data-type="${escapeHtml(tag.type)}" data-value="${escapeHtml(tag.value)}">
        <span>${escapeHtml(formatTagLabel(tag.type, tag.value))}</span>
        <i class="fas fa-times text-xs"></i>
      </button>
    `,
    )
    .join('');

  $('#activeFilterTags').html(html);
}

function updatePriceLabels(minValue, maxValue) {
  $('#priceMinLabel').text(formatPrice(minValue));
  $('#priceMaxLabel').text(formatPrice(maxValue));
}

function setFilterButtonState($elements, selectedValues = []) {
  $elements.each(function () {
    const $button = $(this);
    const value = String($button.data('value'));
    const isSelected = selectedValues.includes(value) || selectedValues.includes(value.toUpperCase());

    $button.toggleClass('is-selected', isSelected);

    if (isSelected) {
      $button.removeClass('border-brand-soft').addClass('border-brand-purple bg-brand-soft text-brand-purple');
    } else {
      $button.removeClass('border-brand-purple bg-brand-soft text-brand-purple').addClass('border-brand-soft');
    }
  });
}

function setFilterPanelOpen(isOpen) {
  const $panel = $('#filterSectionPanel');
  const $button = $('#toggleFiltersBtn');
  const $icon = $button.find('i');

  if (isOpen) {
    $panel.removeClass('max-h-0 opacity-0').addClass('max-h-[900px] opacity-100 mt-4');
    $button.attr('aria-expanded', 'true');
    $icon.removeClass('fa-chevron-down').addClass('fa-chevron-up');
    return;
  }

  $panel.removeClass('max-h-[900px] opacity-100 mt-4').addClass('max-h-0 opacity-0');
  $button.attr('aria-expanded', 'false');
  $icon.removeClass('fa-chevron-up').addClass('fa-chevron-down');
}

function syncUiFromUrl() {
  const filters = getFiltersFromUrl();

  $('#sortSelect').val(filters.sort || 'popular');

  const minValue = Number.isFinite(filters.preco_min) ? filters.preco_min : 50;
  const maxValue = Number.isFinite(filters.preco_max) ? filters.preco_max : 450;

  $('#priceRangeMin').val(minValue);
  $('#priceRangeMax').val(maxValue);
  $('#priceMinInput').val(Number.isFinite(filters.preco_min) ? filters.preco_min : '');
  $('#priceMaxInput').val(Number.isFinite(filters.preco_max) ? filters.preco_max : '');
  updatePriceLabels(minValue, maxValue);

  setFilterButtonState($('.filter-size-btn'), filters.tamanho);
  setFilterButtonState($('.filter-color-btn'), filters.cor);
  setFilterButtonState($('.filter-material-btn'), filters.material);

  renderActiveFilterTags(filters);

  const hasAnyFilter =
    filters.tamanho.length ||
    filters.cor.length ||
    filters.material.length ||
    Number.isFinite(filters.preco_min) ||
    Number.isFinite(filters.preco_max);

  setFilterPanelOpen(Boolean(hasAnyFilter));
}

function collectFiltersFromUi() {
  const categorySlug = getCategoryFromUrl('camisetas');

  const tamanho = $('.filter-size-btn.is-selected')
    .map(function () {
      return String($(this).data('value')).toUpperCase();
    })
    .get();

  const cor = $('.filter-color-btn.is-selected')
    .map(function () {
      return String($(this).data('value')).toLowerCase();
    })
    .get();

  const material = $('.filter-material-btn.is-selected')
    .map(function () {
      return String($(this).data('value')).toLowerCase();
    })
    .get();

  const precoMinRaw = Number($('#priceMinInput').val());
  const precoMaxRaw = Number($('#priceMaxInput').val());

  const preco_min = Number.isFinite(precoMinRaw) && precoMinRaw > 0 ? precoMinRaw : null;
  const preco_max = Number.isFinite(precoMaxRaw) && precoMaxRaw > 0 ? precoMaxRaw : null;

  return {
    categoria: categorySlug,
    tamanho,
    cor,
    material,
    preco_min,
    preco_max,
    sort: $('#sortSelect').val() || 'popular',
  };
}

function applyFiltersFromUrl() {
  const filters = getFiltersFromUrl();

  const categoryProducts = baseProducts.filter((product) => matchesCategory(product, filters.categoria));

  filteredProducts = categoryProducts.filter((product) => {
    const productSizes = (product.variacoes?.tamanhos || []).map((size) => String(size).toUpperCase());
    const productColors = (product.variacoes?.cores || []).map((color) => normalizeText(color));
    const productMaterial = getProductMaterial(product);
    const productPrice = getDiscountedPrice(product);

    const matchSize = !filters.tamanho.length || filters.tamanho.some((size) => productSizes.includes(size));
    const matchColor = !filters.cor.length || filters.cor.some((color) => productColors.includes(color));
    const matchMaterial = !filters.material.length || filters.material.includes(productMaterial);
    const matchMin = !Number.isFinite(filters.preco_min) || productPrice >= filters.preco_min;
    const matchMax = !Number.isFinite(filters.preco_max) || productPrice <= filters.preco_max;

    return matchSize && matchColor && matchMaterial && matchMin && matchMax;
  });

  if (filters.sort === 'price_asc') {
    filteredProducts.sort((a, b) => getDiscountedPrice(a) - getDiscountedPrice(b));
  } else if (filters.sort === 'price_desc') {
    filteredProducts.sort((a, b) => getDiscountedPrice(b) - getDiscountedPrice(a));
  } else if (filters.sort === 'name_asc') {
    filteredProducts.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  } else {
    filteredProducts.sort((a, b) => Number(b.avaliacao?.total || 0) - Number(a.avaliacao?.total || 0));
  }

  visibleCount = PAGE_SIZE;
  renderProductsGrid();
  renderActiveFilterTags(filters);
}

function updateUrlThenFilter({ push = false } = {}) {
  const nextFilters = collectFiltersFromUi();
  updateUrlFromFilters(nextFilters, { replace: !push });
  syncUiFromUrl();
  applyFiltersFromUrl();
}

function removeOneFilter(type, value) {
  const filters = getFiltersFromUrl();

  if (Array.isArray(filters[type])) {
    filters[type] = filters[type].filter((item) => normalizeText(item) !== normalizeText(value));
  }

  updateUrlFromFilters(filters, { replace: false });
  syncUiFromUrl();
  applyFiltersFromUrl();
}

function clearAllFilters() {
  const categorySlug = getCategoryFromUrl('camisetas');
  updateUrlFromFilters(
    {
      categoria: categorySlug,
      tamanho: [],
      cor: [],
      material: [],
      preco_min: null,
      preco_max: null,
      sort: 'popular',
    },
    { replace: false },
  );

  syncUiFromUrl();
  applyFiltersFromUrl();
}

function setupFilterEvents() {
  const debouncedRangeFilter = debounce(() => {
    updateUrlThenFilter({ push: false });
  }, 140);

  $(document).on('click', '#toggleFiltersBtn', () => {
    const isOpen = $('#toggleFiltersBtn').attr('aria-expanded') === 'true';
    setFilterPanelOpen(!isOpen);
  });

  $(document).on('change', '#sortSelect', () => {
    updateUrlThenFilter({ push: false });
  });

  $(document).on('click', '.filter-size-btn, .filter-color-btn, .filter-material-btn', function () {
    $(this).toggleClass('is-selected');
    updateUrlThenFilter({ push: false });
  });

  $(document).on('input', '#priceRangeMin, #priceRangeMax', function () {
    const minValue = Number($('#priceRangeMin').val());
    const maxValue = Number($('#priceRangeMax').val());

    if (minValue > maxValue) {
      if ($(this).attr('id') === 'priceRangeMin') {
        $('#priceRangeMax').val(minValue);
      } else {
        $('#priceRangeMin').val(maxValue);
      }
    }

    const finalMin = Number($('#priceRangeMin').val());
    const finalMax = Number($('#priceRangeMax').val());
    $('#priceMinInput').val(finalMin);
    $('#priceMaxInput').val(finalMax);
    updatePriceLabels(finalMin, finalMax);
    debouncedRangeFilter();
  });

  $(document).on('change', '#priceMinInput, #priceMaxInput', () => {
    const minValue = Number($('#priceMinInput').val()) || 50;
    const maxValue = Number($('#priceMaxInput').val()) || 450;

    $('#priceRangeMin').val(Math.max(50, Math.min(minValue, 450)));
    $('#priceRangeMax').val(Math.max(50, Math.min(maxValue, 450)));
    updateUrlThenFilter({ push: false });
  });

  $(document).on('click', '#applyFiltersBtn', () => {
    updateUrlThenFilter({ push: true });
  });

  $(document).on('click', '#clearAllFilters', () => {
    clearAllFilters();
  });

  $(document).on('click', '.remove-active-tag', function () {
    removeOneFilter($(this).data('type'), $(this).data('value'));
  });

  $(window).on('popstate', () => {
    syncUiFromUrl();
    applyFiltersFromUrl();
  });
}

function setupProductEvents() {
  $(document).on('click', '.category-product-card', function (e) {
    if ($(e.target).closest('a, button, input, select').length) return;
    const productId = Number($(this).data('id'));
    if (!productId) return;
    window.location.href = `/produto?id=${productId}`;
  });

  $(document).on('click', '#loadMoreProducts', () => {
    visibleCount += PAGE_SIZE;
    renderProductsGrid();
  });
}

async function loadProducts() {
  const response = await fetch(getDataUrl('products.json'));
  if (!response.ok) {
    throw new Error(`Erro ao carregar products.json: ${response.status}`);
  }

  baseProducts = await response.json();
}

$(document).ready(async () => {
  $('body').prepend(createTopBar());
  $('#headerContainer').html(createHeader());
  $('#headerContainer').after(createNavbar({ context: 'page' }));

  const categorySlug = getCategoryFromUrl('camisetas');
  const categoryLabel = getCategoryLabel(categorySlug);
  $('#categoryHeaderContainer').html(createCategoryHeader(categoryLabel));
  $('#filterSectionContainer').html(createFilterSection());

  $('#infoContainer').html(createInfoSection());
  $('#newsletterContainer').html(createNewsletter());
  $('#footerContainer').html(createFooter());

  initTopBar();
  initHeader();
  initNavbar();
  initCategoryHeader();
  initFilterSection();
  initInfoSection();
  initNewsletter();
  initFooter();

  Cart.initCart();
  updateHeaderCartCount(Cart.getTotalItems());

  setupFilterEvents();
  setupProductEvents();

  try {
    await loadProducts();

    const currentFilters = getFiltersFromUrl();
    if (!currentFilters.categoria) {
      updateUrlFromFilters({ ...currentFilters, categoria: categorySlug }, { replace: true });
    }

    syncUiFromUrl();
    applyFiltersFromUrl();
  } catch (error) {
    $('#categoryProductsGrid').html(`
      <div class="col-span-full text-center py-12">
        <p class="font-brand text-xl text-red-600">Erro ao carregar produtos da categoria.</p>
      </div>
    `);
  }
});
