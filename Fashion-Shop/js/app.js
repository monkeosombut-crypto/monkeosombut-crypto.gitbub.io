/* ==========================================================================
   js/app.js
   โค้ดกลางที่ใช้ร่วมกันทุกหน้า: เก็บ/อ่านข้อมูลใน localStorage, navbar,
   dark mode, ไอคอนสินค้า, ตัวช่วยจัดรูปแบบตัวเลข/ดาวคะแนน, toast แจ้งเตือน
   ========================================================================== */

const LS = {
  PRODUCTS: "ffs_products",
  CART: "ffs_cart",
  USERS: "ffs_users",
  CURRENT_USER: "ffs_current_user",
  ORDERS: "ffs_orders",
  LAST_ORDER: "ffs_last_order",
  THEME: "ffs_theme",
};

/* ---------- Init / seed ข้อมูลเริ่มต้น (ทำครั้งเดียวตอนยังไม่มีข้อมูล) ---------- */
function initStorage(){
  if(!localStorage.getItem(LS.PRODUCTS)){
    localStorage.setItem(LS.PRODUCTS, JSON.stringify(PRODUCTS_SEED));
  }
  if(!localStorage.getItem(LS.USERS)){
    // สร้างบัญชีแอดมินตัวอย่างไว้ล่วงหน้า สำหรับทดสอบหน้า Admin
    const users = [{ name:"Admin", email:"admin@shop.com", password:"admin123", isAdmin:true }];
    localStorage.setItem(LS.USERS, JSON.stringify(users));
  }
  if(!localStorage.getItem(LS.CART)) localStorage.setItem(LS.CART, JSON.stringify([]));
  if(!localStorage.getItem(LS.ORDERS)) localStorage.setItem(LS.ORDERS, JSON.stringify([]));
}

/* ---------- Products (จุดเดียวที่ต้องแก้ถ้าจะเปลี่ยนไปใช้ API/MySQL จริง) ---------- */
function getProducts(){ return JSON.parse(localStorage.getItem(LS.PRODUCTS) || "[]"); }
function saveProducts(list){ localStorage.setItem(LS.PRODUCTS, JSON.stringify(list)); }
function getProductById(id){ return getProducts().find(p => p.id === id); }

/* ---------- Cart ---------- */
function getCart(){ return JSON.parse(localStorage.getItem(LS.CART) || "[]"); }
function saveCart(cart){ localStorage.setItem(LS.CART, JSON.stringify(cart)); updateCartBadge(); }
function addToCart(productId, color, size, qty){
  const cart = getCart();
  const existing = cart.find(c => c.productId === productId && c.color === color && c.size === size);
  if(existing){ existing.qty += qty; }
  else { cart.push({ productId, color, size, qty }); }
  saveCart(cart);
}
function cartCount(){ return getCart().reduce((n,c) => n + c.qty, 0); }
function updateCartBadge(){
  const el = document.getElementById("cartCount");
  if(el) el.textContent = cartCount();
}

/* ---------- Users / Auth ---------- */
function getUsers(){ return JSON.parse(localStorage.getItem(LS.USERS) || "[]"); }
function saveUsers(list){ localStorage.setItem(LS.USERS, JSON.stringify(list)); }
function getCurrentUser(){
  const raw = localStorage.getItem(LS.CURRENT_USER) || sessionStorage.getItem(LS.CURRENT_USER);
  return raw ? JSON.parse(raw) : null;
}
function setCurrentUser(user, remember){
  const raw = JSON.stringify(user);
  if(remember) localStorage.setItem(LS.CURRENT_USER, raw);
  else sessionStorage.setItem(LS.CURRENT_USER, raw);
}
function logout(){
  localStorage.removeItem(LS.CURRENT_USER);
  sessionStorage.removeItem(LS.CURRENT_USER);
  location.href = "index.html";
}

/* ---------- Orders ---------- */
function getOrders(){ return JSON.parse(localStorage.getItem(LS.ORDERS) || "[]"); }
function addOrder(order){
  const orders = getOrders();
  orders.unshift(order);
  localStorage.setItem(LS.ORDERS, JSON.stringify(orders));
  localStorage.setItem(LS.LAST_ORDER, order.id);
}
function getOrderById(id){ return getOrders().find(o => o.id === id); }

/* ---------- Formatters ---------- */
function money(n){ return "฿" + Number(n).toLocaleString("th-TH"); }
function starsHTML(rating){
  const full = Math.round(rating);
  let h = "";
  for(let i=1;i<=5;i++) h += `<span class="star ${i<=full?"on":""}">★</span>`;
  return h;
}

/* ---------- ไอคอนสินค้าแบบ SVG (ยังไม่มีรูปสินค้าจริง จึงใช้ไอคอนตามหมวดหมู่) ----------
   เมื่อมีรูปสินค้าจริงแล้ว เพียงแก้ productThumbHTML() ให้คืนค่า <img src="..."> แทนได้เลย */
const ICONS = {
  shirt: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M35 8 L15 22 L24 35 L33 28 L33 92 L67 92 L67 28 L76 35 L85 22 L65 8 L58 15 Q50 20 42 15 Z"/></svg>`,
  pants: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M28 8 H72 L74 30 L64 92 H54 L50 45 L46 92 H36 L26 30 Z"/></svg>`,
  shoes: `<svg viewBox="0 0 100 100" fill="currentColor"><path d="M8 70 H55 V50 L72 42 L92 52 L92 66 C92 73 86 78 79 78 H8 Z"/></svg>`,
  bag: `<svg viewBox="0 0 100 100"><path d="M32 34 V24 C32 14 40 8 50 8 C60 8 68 14 68 24 V34" fill="none" stroke="currentColor" stroke-width="5"/><path d="M20 34 H80 L74 90 H26 Z" fill="currentColor"/></svg>`,
  accessory: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5"><rect x="40" y="4" width="20" height="14" rx="3" fill="currentColor" stroke="none"/><rect x="40" y="82" width="20" height="14" rx="3" fill="currentColor" stroke="none"/><circle cx="50" cy="50" r="26"/><line x1="50" y1="50" x2="50" y2="35"/><line x1="50" y1="50" x2="61" y2="55"/></svg>`,
};
function productThumbHTML(product, colorName, extraClass){
  const hex = COLOR_HEX[colorName] || COLOR_HEX[product.colors[0]] || "#9AA5B1";
  const icon = ICONS[product.category] || ICONS.accessory;
  return `<div class="p-thumb ${extraClass||""}" style="background:${hex}22">
      <span class="p-icon" style="color:${hex==="#FFFFFF"?"#B7C0C4":hex}">${icon}</span>
    </div>`;
}

/* ---------- Product card (ใช้ร่วมกันหน้า index.html และ products.html) ---------- */
function productCardHTML(p){
  const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : null;
  return `
    <div class="card">
      <a href="product.html?id=${p.id}" class="card-link">
        ${productThumbHTML(p, p.colors[0])}
        ${p.badge ? `<span class="badge ${p.badge}">${p.badge === "new" ? "New" : p.badge === "best" ? "Best" : "Sale"}</span>` : ""}
      </a>
      <div class="card-body">
        <a href="product.html?id=${p.id}" class="card-link">
          <p class="c-name">${p.name}</p>
          <p class="c-name-th">${p.nameTh}</p>
          <div class="stars">${starsHTML(p.rating)} <span class="rv">(${p.reviews})</span></div>
        </a>
        <div class="c-price-row">
          <span class="c-price">${money(p.price)}</span>
          ${p.originalPrice ? `<span class="c-price-old">${money(p.originalPrice)}</span><span class="c-disc">-${discount}%</span>` : ""}
        </div>
        <button class="btn sm block add-cart-btn" data-id="${p.id}">เพิ่มลงตะกร้า</button>
      </div>
    </div>`;
}
function bindAddToCartButtons(scope){
  (scope || document).querySelectorAll(".add-cart-btn").forEach(btn => {
    btn.onclick = () => {
      const p = getProductById(btn.dataset.id);
      addToCart(p.id, p.colors[0], p.sizes[0], 1);
      toast(`เพิ่ม "${p.name}" ลงตะกร้าแล้ว ✓`);
    };
  });
}

/* ---------- Toast แจ้งเตือนสั้น ๆ ---------- */
function toast(msg){
  let box = document.getElementById("toastBox");
  if(!box){
    box = document.createElement("div");
    box.id = "toastBox";
    box.className = "toast-box";
    document.body.appendChild(box);
  }
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => t.classList.add("show"), 10);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 2400);
}

/* ---------- Dark mode ---------- */
function applyTheme(){
  const theme = localStorage.getItem(LS.THEME) || "light";
  document.documentElement.setAttribute("data-theme", theme);
  const btn = document.getElementById("darkToggle");
  if(btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
}
function toggleTheme(){
  const cur = localStorage.getItem(LS.THEME) || "light";
  localStorage.setItem(LS.THEME, cur === "dark" ? "light" : "dark");
  applyTheme();
}

/* ---------- Navbar: auth area, search, mobile menu ---------- */
function renderAuthArea(){
  const el = document.getElementById("authArea");
  if(!el) return;
  const user = getCurrentUser();
  if(user){
    el.innerHTML = `<div class="auth-menu">
        <button class="icon-btn user-btn" id="userBtn">👤 ${user.name.split(" ")[0]}</button>
        <div class="auth-dropdown" id="authDropdown">
          ${user.isAdmin ? `<a href="admin.html">Admin Dashboard</a>` : ""}
          <a href="cart.html">ตะกร้าของฉัน</a>
          <button id="logoutBtn">ออกจากระบบ</button>
        </div>
      </div>`;
    document.getElementById("userBtn").onclick = () => document.getElementById("authDropdown").classList.toggle("open");
    document.getElementById("logoutBtn").onclick = logout;
  } else {
    el.innerHTML = `<a href="login.html" class="icon-btn">เข้าสู่ระบบ</a>`;
  }
}

function initNavbar(){
  updateCartBadge();
  applyTheme();
  renderAuthArea();

  const darkBtn = document.getElementById("darkToggle");
  if(darkBtn) darkBtn.onclick = toggleTheme;

  const menuBtn = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");
  if(menuBtn && nav) menuBtn.onclick = () => nav.classList.toggle("open");

  const searchForm = document.getElementById("navSearch");
  if(searchForm){
    searchForm.onsubmit = (e) => {
      e.preventDefault();
      const q = document.getElementById("searchInput").value.trim();
      location.href = "products.html" + (q ? "?q=" + encodeURIComponent(q) : "");
    };
  }

  const yearEl = document.getElementById("year");
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  document.addEventListener("click", (e) => {
    const dd = document.getElementById("authDropdown");
    if(dd && !e.target.closest(".auth-menu")) dd.classList.remove("open");
  });
}

/* ---------- Run on every page ---------- */
initStorage();
document.addEventListener("DOMContentLoaded", initNavbar);
