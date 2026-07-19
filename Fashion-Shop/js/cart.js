/* ==========================================================================
   js/cart.js — เฉพาะหน้า cart.html
   ========================================================================== */

const COUPONS = {
  SAVE10:  { type:"percent", value:10,  label:"ลด 10%" },
  SAVE50:  { type:"flat",    value:50,  label:"ลด ฿50" },
  WELCOME: { type:"percent", value:15,  label:"ลด 15% ลูกค้าใหม่" },
};
let appliedCoupon = null;

function cartWithDetails(){
  const products = getProducts();
  return getCart().map(item => ({
    ...item,
    product: products.find(p => p.id === item.productId),
  })).filter(x => x.product); // กันกรณีสินค้าถูกลบไปจากระบบแล้ว
}

function renderCartPage(){
  const items = cartWithDetails();
  const layout = document.getElementById("cartLayout");
  const empty = document.getElementById("cartEmpty");

  if(items.length === 0){
    layout.style.display = "none";
    empty.style.display = "block";
    return;
  }
  layout.style.display = "grid";
  empty.style.display = "none";

  document.getElementById("cartItems").innerHTML = items.map((it, i) => `
    <div class="cart-row">
      ${productThumbHTML(it.product, it.color, "cart-thumb")}
      <div class="cart-row-info">
        <a href="product.html?id=${it.product.id}" class="ci-name">${it.product.name}</a>
        <p class="ci-meta">สี: ${it.color} · ไซซ์: ${it.size}</p>
        <p class="ci-price-mobile">${money(it.product.price)}</p>
        <button class="ci-remove" data-i="${i}">ลบสินค้า</button>
      </div>
      <div class="ci-qty">
        <button class="qm" data-i="${i}">−</button>
        <span>${it.qty}</span>
        <button class="qp" data-i="${i}">+</button>
      </div>
      <div class="ci-price">${money(it.product.price * it.qty)}</div>
    </div>
  `).join("");

  document.querySelectorAll(".qm").forEach(b => b.onclick = () => changeQty(+b.dataset.i, -1));
  document.querySelectorAll(".qp").forEach(b => b.onclick = () => changeQty(+b.dataset.i, 1));
  document.querySelectorAll(".ci-remove").forEach(b => b.onclick = () => removeItem(+b.dataset.i));

  renderSummary(items);
}

function changeQty(index, delta){
  const cart = getCart();
  const item = cart[index];
  if(!item) return;
  const product = getProductById(item.productId);
  item.qty = Math.max(1, Math.min(product ? product.stock : 99, item.qty + delta));
  saveCart(cart);
  renderCartPage();
}

function removeItem(index){
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCartPage();
}

function renderSummary(items){
  const subtotal = items.reduce((sum, it) => sum + it.product.price * it.qty, 0);
  let discount = 0;
  if(appliedCoupon){
    discount = appliedCoupon.type === "percent" ? Math.round(subtotal * appliedCoupon.value / 100) : appliedCoupon.value;
    discount = Math.min(discount, subtotal);
  }
  const total = subtotal - discount;

  document.getElementById("sumSubtotal").textContent = money(subtotal);
  const discRow = document.getElementById("sumDiscountRow");
  if(discount > 0){
    discRow.style.display = "flex";
    document.getElementById("sumDiscountLabel").textContent = `ส่วนลด (${appliedCoupon.label})`;
    document.getElementById("sumDiscount").textContent = "-" + money(discount);
  } else {
    discRow.style.display = "none";
  }
  document.getElementById("sumTotal").textContent = money(total);
}

function initCartPage(){
  if(!document.getElementById("cartLayout")) return;
  renderCartPage();

  document.getElementById("applyCouponBtn").onclick = () => {
    const code = document.getElementById("couponInput").value.trim().toUpperCase();
    if(!code) return;
    if(COUPONS[code]){
      appliedCoupon = COUPONS[code];
      toast(`ใช้คูปอง "${code}" สำเร็จ ✓`);
    } else {
      appliedCoupon = null;
      toast("ไม่พบคูปองนี้ ลองใหม่อีกครั้งนะคะ");
    }
    renderSummary(cartWithDetails());
  };

  document.getElementById("checkoutBtn").onclick = () => {
    const items = cartWithDetails();
    if(items.length === 0) return;
    const subtotal = items.reduce((sum, it) => sum + it.product.price * it.qty, 0);
    let discount = 0;
    if(appliedCoupon){
      discount = appliedCoupon.type === "percent" ? Math.round(subtotal * appliedCoupon.value / 100) : appliedCoupon.value;
      discount = Math.min(discount, subtotal);
    }
    const order = {
      id: "FS" + Date.now().toString().slice(-8),
      date: new Date().toISOString(),
      customer: getCurrentUser()?.name || "Guest",
      items: items.map(it => ({
        name: it.product.name, category: it.product.category, color: it.color, size: it.size,
        qty: it.qty, price: it.product.price,
      })),
      coupon: appliedCoupon ? { code: document.getElementById("couponInput").value.trim().toUpperCase(), ...appliedCoupon } : null,
      subtotal, discount, total: subtotal - discount,
    };
    addOrder(order);
    saveCart([]);
    location.href = "receipt.html";
  };
}

document.addEventListener("DOMContentLoaded", initCartPage);
