/* ==========================================================================
   js/admin.js — เฉพาะหน้า admin.html
   ========================================================================== */

let adminSearchTerm = "";

function initAdminPage(){
  const guardEl = document.getElementById("adminGuard");
  const contentEl = document.getElementById("adminContent");
  if(!guardEl) return;

  const user = getCurrentUser();
  if(!user || !user.isAdmin){
    guardEl.innerHTML = `
      <div class="empty-state">
        <div class="em-icon">🔒</div>
        <p>หน้านี้สำหรับแอดมินเท่านั้น กรุณาเข้าสู่ระบบด้วยบัญชีแอดมิน</p>
        <p class="demo-note" style="max-width:320px;margin:14px auto 0">
          บัญชีทดสอบ: <b>admin@shop.com</b> / <b>admin123</b>
        </p>
        <a class="btn" href="login.html" style="margin-top:16px">ไปหน้าเข้าสู่ระบบ</a>
      </div>`;
    contentEl.style.display = "none";
    return;
  }

  contentEl.style.display = "block";
  populateCategorySelect();
  renderStats();
  renderBarChart();
  renderProductTable();
  renderOrderTable();
  bindAdminEvents();
}

function populateCategorySelect(){
  document.getElementById("pf_category").innerHTML =
    CATEGORIES.map(c => `<option value="${c.key}">${c.labelTh}</option>`).join("");
}

function renderStats(){
  const products = getProducts();
  const orders = getOrders();
  const revenue = orders.reduce((sum,o) => sum + o.total, 0);
  const lowStock = products.filter(p => p.stock < 10).length;

  const stats = [
    { label:"สินค้าทั้งหมด", value: products.length, icon:"📦" },
    { label:"คำสั่งซื้อทั้งหมด", value: orders.length, icon:"🧾" },
    { label:"รายได้รวม", value: money(revenue), icon:"💰" },
    { label:"สินค้าใกล้หมดสต็อก", value: lowStock, icon:"⚠️" },
  ];
  document.getElementById("statGrid").innerHTML = stats.map(s => `
    <div class="stat-card">
      <span class="stat-icon">${s.icon}</span>
      <div><p class="stat-value">${s.value}</p><p class="stat-label">${s.label}</p></div>
    </div>`).join("");
}

function renderBarChart(){
  const orders = getOrders();
  const revByCat = {};
  CATEGORIES.forEach(c => revByCat[c.key] = 0);
  orders.forEach(o => o.items.forEach(it => {
    if(revByCat[it.category] != null) revByCat[it.category] += it.price * it.qty;
  }));
  const max = Math.max(1, ...Object.values(revByCat));

  document.getElementById("barChart").innerHTML = CATEGORIES.map(c => `
    <div class="bar-row">
      <span class="bar-label">${c.emoji} ${c.labelTh}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(revByCat[c.key]/max*100).toFixed(1)}%"></div></div>
      <span class="bar-value">${money(revByCat[c.key])}</span>
    </div>`).join("");
}

function renderProductTable(){
  const term = adminSearchTerm.toLowerCase();
  const products = getProducts().filter(p =>
    !term || p.name.toLowerCase().includes(term) || p.nameTh.includes(adminSearchTerm));

  document.getElementById("productTableBody").innerHTML = products.map(p => `
    <tr>
      <td>${productThumbHTML(p, p.colors[0], "admin-thumb")}</td>
      <td><b>${p.name}</b><br><span class="mute">${p.nameTh}</span></td>
      <td>${CATEGORIES.find(c=>c.key===p.category)?.labelTh || p.category}</td>
      <td>${money(p.price)}</td>
      <td class="${p.stock < 10 ? "low-stock" : ""}">${p.stock}</td>
      <td>${p.badge ? `<span class="badge-tag ${p.badge}">${p.badge}</span>` : "-"}</td>
      <td class="row-actions">
        <button class="icon-link edit-btn" data-id="${p.id}">แก้ไข</button>
        <button class="icon-link del-btn" data-id="${p.id}">ลบ</button>
      </td>
    </tr>`).join("");

  document.querySelectorAll(".edit-btn").forEach(b => b.onclick = () => openProductModal(b.dataset.id));
  document.querySelectorAll(".del-btn").forEach(b => b.onclick = () => deleteProduct(b.dataset.id));
}

function renderOrderTable(){
  const orders = getOrders();
  const tbody = document.getElementById("orderTableBody");
  if(orders.length === 0){
    tbody.innerHTML = `<tr><td colspan="5" class="mute" style="text-align:center;padding:20px">ยังไม่มีคำสั่งซื้อ</td></tr>`;
    return;
  }
  tbody.innerHTML = orders.map(o => `
    <tr>
      <td><b>${o.id}</b></td>
      <td>${new Date(o.date).toLocaleDateString("th-TH")}</td>
      <td>${o.customer}</td>
      <td>${o.items.reduce((n,i)=>n+i.qty,0)} ชิ้น</td>
      <td>${money(o.total)}</td>
    </tr>`).join("");
}

/* ---------- Product modal (Add / Edit) ---------- */
function openProductModal(id){
  const backdrop = document.getElementById("modalBackdrop");
  const form = document.getElementById("productForm");
  form.reset();
  const p = id ? getProductById(id) : null;

  document.getElementById("modalTitle").textContent = p ? "แก้ไขสินค้า" : "เพิ่มสินค้า";
  document.getElementById("pf_id").value = p ? p.id : "";
  document.getElementById("pf_name").value = p ? p.name : "";
  document.getElementById("pf_nameTh").value = p ? p.nameTh : "";
  document.getElementById("pf_category").value = p ? p.category : CATEGORIES[0].key;
  document.getElementById("pf_price").value = p ? p.price : "";
  document.getElementById("pf_originalPrice").value = p && p.originalPrice ? p.originalPrice : "";
  document.getElementById("pf_stock").value = p ? p.stock : "";
  document.getElementById("pf_badge").value = p && p.badge ? p.badge : "";
  document.getElementById("pf_material").value = p ? p.material : "";
  document.getElementById("pf_colors").value = p ? p.colors.join(", ") : "";
  document.getElementById("pf_sizes").value = p ? p.sizes.join(", ") : "";
  document.getElementById("pf_description").value = p ? p.description : "";

  backdrop.classList.add("open");
}
function closeProductModal(){
  document.getElementById("modalBackdrop").classList.remove("open");
}

function deleteProduct(id){
  const p = getProductById(id);
  if(!confirm(`ต้องการลบ "${p.name}" ใช่หรือไม่?`)) return;
  saveProducts(getProducts().filter(x => x.id !== id));
  renderProductTable();
  renderStats();
  toast("ลบสินค้าแล้ว");
}

function bindAdminEvents(){
  document.getElementById("addProductBtn").onclick = () => openProductModal(null);
  document.getElementById("cancelModalBtn").onclick = closeProductModal;
  document.getElementById("modalBackdrop").onclick = (e) => {
    if(e.target.id === "modalBackdrop") closeProductModal();
  };
  document.getElementById("adminSearch").oninput = (e) => {
    adminSearchTerm = e.target.value;
    renderProductTable();
  };

  document.getElementById("productForm").onsubmit = (e) => {
    e.preventDefault();
    const id = document.getElementById("pf_id").value;
    const products = getProducts();
    const data = {
      name: document.getElementById("pf_name").value.trim(),
      nameTh: document.getElementById("pf_nameTh").value.trim(),
      category: document.getElementById("pf_category").value,
      price: Number(document.getElementById("pf_price").value),
      originalPrice: document.getElementById("pf_originalPrice").value ? Number(document.getElementById("pf_originalPrice").value) : null,
      stock: Number(document.getElementById("pf_stock").value),
      badge: document.getElementById("pf_badge").value || null,
      material: document.getElementById("pf_material").value.trim(),
      colors: document.getElementById("pf_colors").value.split(",").map(s => s.trim()).filter(Boolean),
      sizes: document.getElementById("pf_sizes").value.split(",").map(s => s.trim()).filter(Boolean),
      description: document.getElementById("pf_description").value.trim(),
    };

    if(id){
      const idx = products.findIndex(p => p.id === id);
      products[idx] = { ...products[idx], ...data };
      toast("แก้ไขสินค้าเรียบร้อย ✓");
    } else {
      const newId = "p" + (Date.now().toString().slice(-6));
      products.push({ id:newId, rating:5.0, reviews:0, ...data });
      toast("เพิ่มสินค้าใหม่เรียบร้อย ✓");
    }
    saveProducts(products);
    closeProductModal();
    renderProductTable();
    renderStats();
    renderBarChart();
  };
}

document.addEventListener("DOMContentLoaded", initAdminPage);
