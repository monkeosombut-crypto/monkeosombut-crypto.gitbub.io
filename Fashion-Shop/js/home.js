/* ==========================================================================
   js/home.js — เฉพาะหน้า index.html: หมวดสินค้า + สินค้าแนะนำ
   ========================================================================== */

function renderCategories(){
  const el = document.getElementById("catGrid");
  if(!el) return;
  el.innerHTML = CATEGORIES.map(c => `
    <a class="cat-card" href="products.html?category=${c.key}">
      <span class="cat-emoji">${c.emoji}</span>
      <span class="cat-label">${c.labelTh}</span>
    </a>
  `).join("");
}

function renderFeatured(){
  const el = document.getElementById("featuredGrid");
  if(!el) return;
  const products = getProducts().filter(p => p.badge === "best" || p.badge === "new").slice(0, 8);
  el.innerHTML = products.map(productCardHTML).join("");
  bindAddToCartButtons(el);
}

document.addEventListener("DOMContentLoaded", () => {
  renderCategories();
  renderFeatured();
});
