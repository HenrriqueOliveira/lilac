import $ from "jquery";
import { createTopBar, initTopBar } from "../components/TopBar.js";
import { createHeader, initHeader, updateHeaderCartCount } from "../components/Header.js";
import { createNavbar, initNavbar } from "../components/Navbar.js";
import { createInfoSection, initInfoSection } from "../components/InfoSection.js";
import { createNewsletter, initNewsletter } from "../components/Newsletter.js";
import { createFooter, initFooter } from "../components/Footer.js";
import * as Cart from "../cart.js";
import { escapeHtml, sanitizeImageSrc, toSafeNumber } from "../utils/sanitize.js";
import { fetchCepData, formatCepAddress, formatCepInput } from "../utils/cepService.js";
import { getDataUrl } from "../utils/dataUrl.js";
import "../styles/main.css";

let selectedBundleIds = new Set();

function formatPrice(price) {
    return `R$ ${price.toFixed(2).replace(".", ",")}`;
}

function getCategoryName(categoryId, categories) {
    const category = categories.find((item) => Number(item.id) === Number(categoryId));
    return category ? category.name : "Categoria";
}

function getDiscountedPrice(product) {
  const discount = toSafeNumber(product.discount, 20);
  return toSafeNumber(product.preco, 0) * (1 - discount / 100);
}

function renderRating(product) {
    const nota = Number(product.avaliacao?.nota || 0);
    const total = Number(product.avaliacao?.total || 0);
    const fullStars = Math.round(nota);
    const stars = Array(5)
        .fill(0)
        .map((_, index) => `<i class="fas fa-star ${index < fullStars ? "text-yellow-400" : "text-gray-300"}"></i>`)
        .join("");

    return `
    <div class="mt-3 flex items-center gap-2 text-sm font-brand">
      <div class="flex items-center gap-1">${stars}</div>
      <span class="text-brand-purple font-bold">${nota.toFixed(1)}</span>
      <span class="text-gray-500">(${total} avaliações)</span>
    </div>
  `;
}

function renderVariationOptions(title, values, inputName) {
    const hasValues = Array.isArray(values) && values.length > 0;

    if (!hasValues) {
        return `
      <div class="mt-4 opacity-50">
        <p class="font-brand text-sm text-gray-500 mb-2">${title}</p>
        <button type="button" disabled class="h-10 px-4 rounded-full border border-brand-soft text-gray-400 font-brand cursor-not-allowed">
          Sem variação disponível
        </button>
      </div>
    `;
    }

    const optionsHtml = values
        .map(
            (value, index) => {
                const safeValue = escapeHtml(value);
                return `
        <button type="button" class="product-variation-btn h-10 px-4 rounded-full border border-brand-soft text-brand-purple font-brand ${index === 0 ? "bg-brand-soft" : ""}" data-input="${escapeHtml(inputName)}" data-value="${safeValue}">
          ${safeValue}
        </button>
      `;
            },
        )
        .join("");

    return `
    <div class="mt-4">
      <p class="font-brand text-sm text-gray-500 mb-2">${title}</p>
      <div class="flex flex-wrap gap-2">
        ${optionsHtml}
      </div>
      <input type="hidden" id="${inputName}" value="${values[0]}" />
    </div>
  `;
}

function renderSideThumbnails(product) {
    const safeImage = sanitizeImageSrc(product.imagem);
    const safeName = escapeHtml(product.nome);
    return Array(4)
        .fill(0)
        .map(
            (_, index) => `
        <button class="product-thumb ${index === 0 ? "ring-2 ring-brand-purple" : ""} w-full rounded-xl overflow-hidden" data-img="${safeImage}">
          <img src="${safeImage}" alt="${safeName}" class="w-full h-24 object-cover" />
        </button>
      `,
        )
        .join("");
}

function renderBuyTogetherCards(baseProduct, allProducts) {
    const items = allProducts;

    return items
        .map((product) => {
            const discounted = getDiscountedPrice(product);
            const isSelected = selectedBundleIds.has(Number(product.id));
            const productImage = sanitizeImageSrc(product.imagem);
            const productName = escapeHtml(product.nome);
            const productCategory = escapeHtml(product.categoria);
            const productId = toSafeNumber(product.id, 0);
            return `
        <article class="bg-white rounded-xl border ${isSelected ? "border-brand-purple" : "border-brand-soft"} overflow-hidden">
          <div class="relative">
            <button type="button" class="bundle-select absolute top-2 left-2 w-6 h-6 rounded-full border ${isSelected ? "bg-brand-purple border-brand-purple text-white" : "bg-white border-brand-soft text-brand-purple"} flex items-center justify-center text-xs" data-id="${productId}">
              <i class="fas ${isSelected ? "fa-check" : "fa-plus"}"></i>
            </button>
            <img src="${productImage}" alt="${productName}" class="w-full h-40 object-cover" />
          </div>
          <div class="p-3">
            <p class="font-brand text-sm text-gray-700 line-clamp-2 min-h-[40px]">${productName}</p>
            <div class="mt-2 flex items-center justify-between gap-2">
              <span class="text-gray-400 text-xs line-through">${formatPrice(toSafeNumber(product.preco, 0))}</span>
              <span class="text-brand-purple font-extrabold font-brand">${formatPrice(discounted)}</span>
            </div>
            <p class="mt-2 text-xs text-gray-500 font-brand uppercase">${productCategory}</p>
          </div>
        </article>
      `;
        })
        .join("");
}

function renderRelatedCards(baseProduct, allProducts) {
    const related = allProducts
        .filter((item) => Number(item.id) !== Number(baseProduct.id))
        .sort((a, b) => Number(a.categoria === baseProduct.categoria) - Number(b.categoria === baseProduct.categoria))
        .reverse()
        .slice(0, 4);

    return related
        .map((product) => {
            const discounted = getDiscountedPrice(product);
            const productImage = sanitizeImageSrc(product.imagem);
            const productName = escapeHtml(product.nome);
            const productId = toSafeNumber(product.id, 0);
            const discount = toSafeNumber(product.discount, 20);
            return `
        <article class="bg-white rounded-xl border border-brand-soft overflow-hidden min-w-[240px] md:min-w-0">
          <div class="relative">
            <span class="absolute top-2 left-2 bg-white text-brand-purple text-[10px] font-semibold px-2 py-1 rounded-full">${discount}% off</span>
            <img src="${productImage}" alt="${productName}" class="w-full h-44 object-cover" />
          </div>
          <div class="p-3">
            <p class="font-brand text-sm text-gray-700 line-clamp-2 min-h-[40px]">${productName}</p>
            <div class="mt-2 flex items-center justify-between gap-2">
              <span class="text-gray-400 text-xs line-through">${formatPrice(toSafeNumber(product.preco, 0))}</span>
              <span class="text-brand-purple font-extrabold font-brand">${formatPrice(discounted)}</span>
            </div>
            <button class="mt-3 w-full h-10 rounded-full bg-brand-purple text-white font-brand font-bold go-related-product" data-id="${productId}">Ver produto</button>
          </div>
        </article>
      `;
        })
        .join("");
}

function renderFreightPanel() {
    return `
    <div class="mt-4">
      <p class="font-brand text-sm text-gray-500 mb-2">Calcule o frete</p>
      <div class="flex items-center gap-2">
        <input
          id="freightZipInput"
          type="text"
          inputmode="numeric"
          maxlength="9"
          placeholder="Digite seu CEP"
          class="flex-1 h-11 rounded-full border border-brand-soft px-4 font-brand text-brand-purple outline-none"
        />
        <button id="freightCalculateBtn" type="button" class="h-11 px-6 rounded-full border-2 border-brand-purple text-brand-purple font-brand font-bold">
          Calcular
        </button>
      </div>

      <div id="freightOptionsPanel" class="hidden mt-4 rounded-2xl bg-brand-purple p-4 md:p-5">
        <div class="px-1 py-2 flex items-center justify-between">
          <h4 class="font-brand font-extrabold text-2xl uppercase text-white leading-none">Frete</h4>
          <button id="closeFreightOptions" type="button" class="text-white/70 hover:text-white text-2xl leading-none">×</button>
        </div>

        <p class="mt-4 font-brand text-base text-white">Confira abaixo as opções de prazos e preços para o frete.</p>
        <p id="freightAddressInfo" class="mt-2 font-brand text-sm text-white/90"></p>

        <div class="mt-4 p-1 md:p-2">
          ${[0, 1, 2]
              .map(
                  (_, index) => `
              <div class="${index < 2 ? "pb-4 mb-4 border-b border-white/20" : ""}">
                <p class="font-brand font-extrabold text-xl text-white">SEDEX - até 2 dias úteis - R$ 9,29</p>
                <p class="mt-2 font-brand text-base text-white/90">Para todo Brasil com transporte aéreo.</p>
              </div>
            `,
              )
              .join("")}
        </div>
      </div>
    </div>
  `;
}

function renderProduct(product, allProducts, categories, bundleItems, relatedItems) {
    if (!product) {
        return `
      <div class="text-center py-16">
        <h2 class="text-3xl font-brand font-bold text-brand-purple">Produto não encontrado</h2>
        <a href="/" class="inline-block mt-4 px-6 py-3 rounded-full bg-brand-purple text-white font-brand">Voltar para home</a>
      </div>
    `;
    }

    const discountedPrice = getDiscountedPrice(product);
    const categoryName = escapeHtml(getCategoryName(product.categoria, categories));
    const description = escapeHtml(product.descricao || "");
    const productName = escapeHtml(product.nome);
    const productImage = sanitizeImageSrc(product.imagem);
    const productId = toSafeNumber(product.id, 0);
    const discount = toSafeNumber(product.discount, 20);
    const sizes = product.variacoes?.tamanhos || [];
    const colors = product.variacoes?.cores || [];

    return `
    <div>
      <div class="font-brand text-sm text-gray-500 mb-3">Loja | Conta | ${productName}</div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div class="lg:col-span-7 grid grid-cols-12 gap-3">
          <div class="col-span-2 hidden md:flex flex-col gap-3">
            ${renderSideThumbnails(product)}
            <button class="h-9 rounded-full border border-brand-soft text-brand-purple text-sm"><i class="fas fa-chevron-down"></i></button>
          </div>

          <div class="col-span-12 md:col-span-10 rounded-2xl overflow-hidden border border-brand-soft bg-white relative">
            <span class="absolute top-3 left-3 bg-white text-brand-purple text-xs font-semibold px-3 py-1 rounded-full z-10">${discount}% off</span>
            <img id="productMainImage" src="${productImage}" alt="${productName}" class="w-full h-[420px] md:h-[520px] object-cover" />
            <button class="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 text-brand-purple"><i class="fas fa-chevron-left"></i></button>
            <button class="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 text-brand-purple"><i class="fas fa-chevron-right"></i></button>
          </div>

          
        </div>

        <div class="lg:col-span-5 border border-brand-soft rounded-2xl p-4 md:p-5">
          <h1 class="text-2xl md:text-3xl font-brand font-extrabold text-brand-purple leading-tight">${productName}</h1>
          <div class="mt-3 flex items-end gap-4">
            <p class="text-gray-400 text-lg line-through font-brand">${formatPrice(toSafeNumber(product.preco, 0))}</p>
            <p class="text-brand-purple text-4xl font-brand font-extrabold">${formatPrice(discountedPrice)}</p>
          </div>

          <div class="mt-3 flex flex-wrap gap-2">
            <span class="px-3 py-1 rounded-full bg-brand-soft text-brand-purple text-xs font-brand">${categoryName}</span>
            <span class="px-3 py-1 rounded-full bg-brand-soft text-brand-purple text-xs font-brand">${discount}% OFF</span>
          </div>

          ${renderRating(product)}

          ${renderVariationOptions("Tamanho", sizes, "selectedSize")}
          ${renderVariationOptions("Cor", colors, "selectedColor")}

          ${renderFreightPanel()}

          <div class="mt-4">
            <button id="productAddToCart" data-id="${productId}" class="w-full h-12 rounded-full bg-brand-purple text-white font-brand font-bold text-lg">Comprar</button>
            <button class="mt-2 w-full h-11 rounded-full bg-brand-soft text-brand-purple font-brand font-semibold"><i class="fab fa-whatsapp mr-2"></i>Compre no WhatsApp</button>
          </div>

          <div class="mt-4 flex items-center gap-3 text-brand-purple text-sm">
            <span class="font-brand text-gray-500">Compartilhar</span>
            <i class="fab fa-facebook-f"></i>
            <i class="fab fa-instagram"></i>
            <i class="fab fa-whatsapp"></i>
          </div>
        </div>
      </div>

      <section class="mt-6">
        <h3 class="font-brand font-extrabold text-brand-purple uppercase text-xl">Detalhes do produto</h3>
        <p class="mt-2 text-sm text-gray-500 font-brand leading-relaxed">${description}</p>
      </section>

      <section class="mt-12">
        <h2 class="text-center font-brand font-extrabold text-brand-purple uppercase text-2xl mb-4">Compre junto</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          ${renderBuyTogetherCards(product, bundleItems)}
        </div>
        <div class="mt-4 rounded-xl bg-brand-soft py-4 px-4 flex flex-col md:flex-row items-center justify-between gap-3">
          <p class="font-brand text-sm text-gray-600">Selecione os produtos desejados acima para adicionar ao carrinho.</p>
          <button id="bundleAddCart" class="h-10 px-7 rounded-full bg-brand-purple text-white font-brand font-bold">Adicionar ao carrinho</button>
        </div>
      </section>

      <section class="mt-12">
        <h2 class="text-center font-brand font-extrabold text-brand-purple uppercase text-2xl mb-4">Relacionados</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          ${renderRelatedCards(product, relatedItems)}
        </div>
      </section>
    </div>
  `;
}

async function loadPageData(id) {
    const [productsResponse, launchesResponse, categoriesResponse, bundlesResponse, relatedResponse] = await Promise.all([
    fetch(getDataUrl('products.json')),
    fetch(getDataUrl('productLaunch.json')),
    fetch(getDataUrl('category.json')),
    fetch(getDataUrl('productBundles.json')),
    fetch(getDataUrl('productRelated.json')),
    ]);

    const products = await productsResponse.json();
    const launches = await launchesResponse.json();
    const categories = await categoriesResponse.json();
    const bundlesMap = await bundlesResponse.json();
    const relatedMap = await relatedResponse.json();

    const allProductsMap = new Map();
    [...products, ...launches].forEach((item) => {
      allProductsMap.set(Number(item.id), item);
    });
    const allProducts = [...allProductsMap.values()];

    const selected = products.find((item) => Number(item.id) === Number(id)) || launches.find((item) => Number(item.id) === Number(id));

    const bundleIds = bundlesMap[String(id)] || [];
    const relatedIds = relatedMap[String(id)] || [];
    const bundleItems = bundleIds.map((itemId) => allProducts.find((product) => Number(product.id) === Number(itemId))).filter(Boolean);
    const relatedItems = relatedIds.map((itemId) => allProducts.find((product) => Number(product.id) === Number(itemId))).filter(Boolean);

    return { selected, allProducts, categories, bundleItems, relatedItems };
}

$(document).ready(async () => {
    $("body").prepend(createTopBar());
    $("#headerContainer").html(createHeader());
    $("#headerContainer").after(createNavbar({ context: "page" }));
    $("#infoContainer").html(createInfoSection());
    $("#newsletterContainer").html(createNewsletter());
    $("#footerContainer").html(createFooter());

    initTopBar();
    initHeader();
    initNavbar();
    initInfoSection();
    initNewsletter();
    initFooter();

    Cart.initCart();
    updateHeaderCartCount(Cart.getTotalItems());

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    try {
        const { selected, allProducts, categories, bundleItems, relatedItems } = await loadPageData(id);
        selectedBundleIds = new Set();
        $("#productDetailContainer").html(renderProduct(selected, allProducts, categories, bundleItems, relatedItems));

        $(document).on("click", "#productAddToCart", function () {
            if (!selected) return;

            const hasSizes = Array.isArray(selected.variacoes?.tamanhos) && selected.variacoes.tamanhos.length > 0;
            const hasColors = Array.isArray(selected.variacoes?.cores) && selected.variacoes.cores.length > 0;
            const size = $("#selectedSize").val();
            const color = $("#selectedColor").val();

            if (hasSizes && !size) {
                alert("Selecione um tamanho antes de continuar.");
                return;
            }

            if (hasColors && !color) {
                alert("Selecione uma cor antes de continuar.");
                return;
            }

            Cart.addItem(selected);
            updateHeaderCartCount(Cart.getTotalItems());
            alert("Produto adicionado ao carrinho!");
        });

        $(document).on("click", ".product-variation-btn", function () {
            const inputId = $(this).data("input");
            const value = $(this).data("value");

            $(`.product-variation-btn[data-input="${inputId}"]`).removeClass("bg-brand-soft");
            $(this).addClass("bg-brand-soft");
            $(`#${inputId}`).val(value);
        });

        $(document).on("click", ".go-related-product", function () {
            const productId = Number($(this).data("id"));
          if (!productId) return;
          window.location.href = `/produto?id=${productId}`;
        });

        $(document).on("click", "#bundleAddCart", function () {
            if (!selectedBundleIds.size) {
                alert("Selecione ao menos um produto em Compre junto.");
                return;
            }

            const productsToAdd = [...selectedBundleIds]
                .map((productId) => allProducts.find((item) => Number(item.id) === Number(productId)))
                .filter(Boolean);

            productsToAdd.forEach((item) => Cart.addItem(item));
            updateHeaderCartCount(Cart.getTotalItems());
            alert("Produtos selecionados adicionados ao carrinho!");
        });

        $(document).on("click", ".bundle-select", function () {
            const productId = Number($(this).data("id"));
            if (!productId) return;

            if (selectedBundleIds.has(productId)) {
                selectedBundleIds.delete(productId);
            } else {
                selectedBundleIds.add(productId);
            }

            $("#productDetailContainer").html(renderProduct(selected, allProducts, categories, bundleItems, relatedItems));
        });

        $(document).on("click", ".product-thumb", function () {
            const img = $(this).data("img");
            $("#productMainImage").attr("src", img);
            $(".product-thumb").removeClass("ring-2 ring-brand-purple");
            $(this).addClass("ring-2 ring-brand-purple");
        });

        $(document).on("input", "#freightZipInput", function () {
          $(this).val(formatCepInput($(this).val()));
        });

        $(document).on("click", "#freightCalculateBtn", async function () {
          const cep = $("#freightZipInput").val();
          if (!cep) {
            alert("Informe um CEP válido para calcular o frete.");
            return;
          }

          $("#freightAddressInfo").text("Consultando CEP...");
          $("#freightOptionsPanel").removeClass("hidden");

          const lookup = await fetchCepData(cep);
          if (!lookup.ok) {
            $("#freightAddressInfo").text(lookup.error);
            return;
          }

          $("#freightAddressInfo").text(formatCepAddress(lookup.data));
        });

        $(document).on("click", "#closeFreightOptions", function () {
          $("#freightOptionsPanel").addClass("hidden");
        });
    } catch (error) {
        $("#productDetailContainer").html(`
      <div class="text-center py-16 text-red-600 font-brand">Erro ao carregar produto.</div>
    `);
    }
});
