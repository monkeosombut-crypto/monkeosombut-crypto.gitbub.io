/* ==========================================================================
   js/product.js
   ใช้ทั้งหน้า products.html (รายการ+ตัวกรอง+ค้นหา) และ product.html (รายละเอียด)
   ========================================================================== */

/* ============================== PRODUCTS.HTML ============================== */

const state = {
  categories: [],
  q: "",
  minPrice: null,
  maxPrice: null,
  colors: [],
  sizes: [],
  sort: "rec",
};

const SIZE_ORDER = ["S","M","L","XL","28","29","30","31","32","33","34","35","36",
  "39","40","41","42","43","44","Free Size"];

function initProductsPage(){
  const grid = document.getElementById("productGrid");
  if(!grid) return;

  const params = new URLSearchParams(location.search);
  if(params.get("category")) state.categories = [params.get("category")];
  if(params.get("q")) state.q = params.get("q");

  renderCategoryFilter();
  renderColorFilter();
  renderSizeFilter();

  document.getElementById("applyPriceBtn").onclick = () => {
    const min = document.getElementById("fMinPrice").value;
    const max = document.getElementById("fMaxPrice").value;
    state.minPrice = min ? Number(min) : null;
    state.maxPrice = max ? Number(max) : null;
    renderResults();
  };
  document.getElementById("sortSelect").onchange = (e) => {
    state.sort = e.target.value;
    renderResults();
  };
  document.getElementById("clearFilters").onclick = () => {
    state.categories = []; state.q = ""; state.minPrice = null; state.maxPrice = null;
    state.colors = []; state.sizes = [];
    document.getElementById("fMinPrice").value = "";
    document.getElementById("fMaxPrice").value = "";
    document.getElementById("searchInput").value = "";
    renderCategoryFilter(); renderColorFilter(); renderSizeFilter();
    renderResults();
  };

  renderResults();
}

function renderCategoryFilter(){
  const el = document.getElementById("fCategory");
  el.innerHTML = CATEGORIES.map(c => `
    <label class="filter-check">
      <input type="checkbox" value="${c.key}" ${state.categories.includes(c.key) ? "checked" : ""}>
      <span>${c.emoji} ${c.labelTh}</span>
    </label>`).join("");
  el.querySelectorAll("input").forEach(inp => {
    inp.onchange = () => {
      state.categories = [...el.querySelectorAll("input:checked")].map(i => i.value);
      renderResults();
    };
  });
}

function renderColorFilter(){
  const el = document.getElementById("fColor");
  el.innerHTML = Object.entries(COLOR_HEX).map(([name, hex]) => `
    <span class="f-swatch ${state.colors.includes(name) ? "active" : ""}" data-color="${name}"
      style="background:${hex}" title="${name}"></span>`).join("");
  el.querySelectorAll(".f-swatch").forEach(sw => {
    sw.onclick = () => {
      const c = sw.dataset.color;
      state.colors = state.colors.includes(c) ? state.colors.filter(x => x !== c) : [...state.colors, c];
      renderColorFilter();
      renderResults();
    };
  });
}

function renderSizeFilter(){
  const el = document.getElementById("fSize");
  const allSizes = [...new Set(getProducts().flatMap(p => p.sizes))]
    .sort((a,b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b));
  el.innerHTML = allSizes.map(s => `
    <span class="f-pill ${state.sizes.includes(s) ? "active" : ""}" data-size="${s}">${s}</span>`).join("");
  el.querySelectorAll(".f-pill").forEach(p => {
    p.onclick = () => {
      const s = p.dataset.size;
      state.sizes = state.sizes.includes(s) ? state.sizes.filter(x => x !== s) : [...state.sizes, s];
      renderSizeFilter();
      renderResults();
    };
  });
}

function filteredProducts(){
  let list = getProducts();
  if(state.categories.length) list = list.filter(p => state.categories.includes(p.category));
  if(state.q) {
    const q = state.q.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.nameTh.includes(state.q));
  }
  if(state.minPrice != null) list = list.filter(p => p.price >= state.minPrice);
  if(state.maxPrice != null) list = list.filter(p => p.price <= state.maxPrice);
  if(state.colors.length) list = list.filter(p => p.colors.some(c => state.colors.includes(c)));
  if(state.sizes.length) list = list.filter(p => p.sizes.some(s => state.sizes.includes(s)));

  switch(state.sort){
    case "priceAsc": list = [...list].sort((a,b) => a.price - b.price); break;
    case "priceDesc": list = [...list].sort((a,b) => b.price - a.price); break;
    case "rating": list = [...list].sort((a,b) => b.rating - a.rating); break;
    case "new": list = [...list].sort((a,b) => (b.badge === "new") - (a.badge === "new")); break;
    default: break; // rec = seed order
  }
  return list;
}

function renderResults(){
  const list = filteredProducts();
  const grid = document.getElementById("productGrid");
  const empty = document.getElementById("emptyState");
  const countEl = document.getElementById("resultCount");
  const titleEl = document.getElementById("pageTitle");
  const activeEl = document.getElementById("activeFilters");

  countEl.textContent = `พบ ${list.length} รายการ`;
  if(state.categories.length === 1){
    const cat = CATEGORIES.find(c => c.key === state.categories[0]);
    titleEl.textContent = cat ? cat.labelTh : "สินค้าทั้งหมด";
  } else if(state.q){
    titleEl.textContent = `ผลการค้นหา: "${state.q}"`;
  } else {
    titleEl.textContent = "สินค้าทั้งหมด";
  }

  const chips = [];
  if(state.q) chips.push(`ค้นหา: ${state.q}`);
  state.colors.forEach(c => chips.push(c));
  state.sizes.forEach(s => chips.push(s));
  activeEl.textContent = chips.length ? chips.join(" · ") : "";

  if(list.length === 0){
    grid.style.display = "none";
    empty.style.display = "block";
  } else {
    grid.style.display = "grid";
    empty.style.display = "none";
    grid.innerHTML = list.map(productCardHTML).join("");
    bindAddToCartButtons(grid);
  }
}

/* ============================== PRODUCT.HTML ============================== */

let PD = { product:null, color:null, size:null, qty:1 };

function initProductDetailPage(){
  const el = document.getElementById("productDetail");
  if(!el) return;

  const id = new URLSearchParams(location.search).get("id");
  const product = getProductById(id);
  if(!product){
    el.innerHTML = `<div class="empty-state"><div class="em-icon">🙁</div><p>ไม่พบสินค้านี้</p><a class="btn" href="products.html" style="margin-top:14px">กลับไปหน้าสินค้า</a></div>`;
    return;
  }
  PD = { product, color: product.colors[0], size: product.sizes[0], qty: 1 };
  renderProductDetail();
}

function renderProductDetail(){
  const p = PD.product;
  document.title = `${p.name} — Fashion Shop`;
  document.getElementById("crumbCategory").textContent = CATEGORIES.find(c => c.key === p.category)?.labelTh || "";
  document.getElementById("crumbCategory").href = `products.html?category=${p.category}`;
  document.getElementById("crumbName").textContent = p.name;

  const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : null;

  document.getElementById("productDetail").innerHTML = `
    <div class="pd-gallery">
      <div class="pd-main" id="pdMain"></div>
      <div class="pd-thumbs" id="pdThumbs"></div>
    </div>
    <div class="pd-info">
      <p class="category">${p.category ? CATEGORIES.find(c=>c.key===p.category).labelTh : ""}</p>
      <h1>${p.name}</h1>
      <p class="pd-name-th">${p.nameTh}</p>
      <div class="stars">${starsHTML(p.rating)} <span class="rv">${p.rating.toFixed(1)} (${p.reviews} รีวิว)</span></div>

      <div class="pd-price-row">
        <span class="pd-price">${money(p.price)}</span>
        ${p.originalPrice ? `<span class="c-price-old">${money(p.originalPrice)}</span><span class="c-disc">-${discount}%</span>` : ""}
      </div>

      <div class="pd-option">
        <p class="field-label">สี: <b id="colorLabel">${PD.color}</b></p>
        <div class="swatch-list" id="pdColors"></div>
      </div>

      <div class="pd-option">
        <p class="field-label">ไซซ์: <b id="sizeLabel">${PD.size}</b></p>
        <div class="pill-list" id="pdSizes"></div>
      </div>

      <div class="pd-option">
        <p class="field-label">จำนวน</p>
        <div class="qty-control">
          <button id="qtyMinus">−</button>
          <span id="qtyVal">1</span>
          <button id="qtyPlus">+</button>
          <span class="stock-note">${p.stock} ชิ้นในสต็อก</span>
        </div>
      </div>

      <div class="pd-actions">
        <button class="btn outline block" id="addCartBtn">เพิ่มลงตะกร้า</button>
        <button class="btn block" id="buyNowBtn">ซื้อเลย</button>
      </div>

      <div class="pd-tabs">
        <div class="pd-tab-head">
          <button class="tab-btn active" data-tab="desc">รายละเอียดสินค้า</button>
          <button class="tab-btn" data-tab="material">วัสดุ</button>
        </div>
        <div class="tab-panel active" data-panel="desc"><p>${p.description}</p></div>
        <div class="tab-panel" data-panel="material"><p>${p.material}</p></div>
      </div>
    </div>
  `;

  renderGallery();
  renderPdColors();
  renderPdSizes();
  bindPdActions();
  renderRelated();
}

/* สร้าง "รูปย่อย 4 รูป" จากไอคอนหมวดหมู่เดียวกัน โดยไล่เฉดสี/สไตล์ให้ต่างกัน
   เพื่อจำลองมุมมองสินค้า จนกว่าจะมีรูปถ่ายสินค้าจริงมาแทนที่ */
function renderGallery(){
  const p = PD.product;
  const hex = COLOR_HEX[PD.color] || "#9AA5B1";
  const variants = [
    { bg: hex + "22", tone: hex, label:"ด้านหน้า" },
    { bg: hex + "40", tone: hex, label:"เฉดเข้ม" },
    { bg: "#F7F8FA", tone: hex, label:"โครงร่าง" },
    { bg: hex + "12", tone: hex, label:"มุมมองอื่น" },
  ];
  document.getElementById("pdMain").innerHTML =
    `<div class="p-thumb pd-thumb-active" style="background:${variants[0].bg}">
       <span class="p-icon" style="color:${variants[0].tone}">${ICONS[p.category]}</span>
     </div>`;
  document.getElementById("pdThumbs").innerHTML = variants.map((v,i) => `
    <div class="p-thumb thumb-sm ${i===0?"selected":""}" data-i="${i}" style="background:${v.bg}">
      <span class="p-icon" style="color:${v.tone}">${ICONS[p.category]}</span>
    </div>`).join("");
  document.querySelectorAll(".thumb-sm").forEach(t => {
    t.onclick = () => {
      document.querySelectorAll(".thumb-sm").forEach(x => x.classList.remove("selected"));
      t.classList.add("selected");
      const v = variants[t.dataset.i];
      document.getElementById("pdMain").innerHTML =
        `<div class="p-thumb" style="background:${v.bg}"><span class="p-icon" style="color:${v.tone}">${ICONS[p.category]}</span></div>`;
    };
  });
}

function renderPdColors(){
  const p = PD.product;
  document.getElementById("pdColors").innerHTML = p.colors.map(c => `
    <span class="f-swatch ${c===PD.color?"active":""}" data-color="${c}" style="background:${COLOR_HEX[c]}" title="${c}"></span>
  `).join("");
  document.querySelectorAll("#pdColors .f-swatch").forEach(sw => {
    sw.onclick = () => {
      PD.color = sw.dataset.color;
      document.getElementById("colorLabel").textContent = PD.color;
      renderPdColors();
      renderGallery();
    };
  });
}

function renderPdSizes(){
  const p = PD.product;
  document.getElementById("pdSizes").innerHTML = p.sizes.map(s => `
    <span class="f-pill ${s===PD.size?"active":""}" data-size="${s}">${s}</span>
  `).join("");
  document.querySelectorAll("#pdSizes .f-pill").forEach(sp => {
    sp.onclick = () => {
      PD.size = sp.dataset.size;
      document.getElementById("sizeLabel").textContent = PD.size;
      renderPdSizes();
    };
  });
}

function bindPdActions(){
  document.getElementById("qtyMinus").onclick = () => {
    PD.qty = Math.max(1, PD.qty - 1);
    document.getElementById("qtyVal").textContent = PD.qty;
  };
  document.getElementById("qtyPlus").onclick = () => {
    PD.qty = Math.min(PD.product.stock, PD.qty + 1);
    document.getElementById("qtyVal").textContent = PD.qty;
  };
  document.getElementById("addCartBtn").onclick = () => {
    addToCart(PD.product.id, PD.color, PD.size, PD.qty);
    toast(`เพิ่ม "${PD.product.name}" ลงตะกร้าแล้ว ✓`);
  };
  document.getElementById("buyNowBtn").onclick = () => {
    addToCart(PD.product.id, PD.color, PD.size, PD.qty);
    location.href = "cart.html";
  };
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.querySelector(`.tab-panel[data-panel="${btn.dataset.tab}"]`).classList.add("active");
    };
  });
}

function renderRelated(){
  const p = PD.product;
  const related = getProducts().filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
  const wrap = document.getElementById("relatedWrap");
  if(!wrap) return;
  if(related.length === 0){ wrap.style.display = "none"; return; }
  document.getElementById("relatedGrid").innerHTML = related.map(productCardHTML).join("");
  bindAddToCartButtons(document.getElementById("relatedGrid"));
}

document.addEventListener("DOMContentLoaded", () => {
  initProductsPage();
  initProductDetailPage();
});
