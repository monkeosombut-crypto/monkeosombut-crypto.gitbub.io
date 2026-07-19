/* ==========================================================================
   js/receipt.js — เฉพาะหน้า receipt.html
   ========================================================================== */

function initReceiptPage(){
  const wrap = document.getElementById("receiptWrap");
  if(!wrap) return;

  const lastId = localStorage.getItem(LS.LAST_ORDER);
  const order = lastId ? getOrderById(lastId) : null;

  if(!order){
    wrap.innerHTML = `<div class="empty-state">
        <div class="em-icon">🧾</div>
        <p>ยังไม่มีคำสั่งซื้อล่าสุดให้แสดง</p>
        <a class="btn" href="products.html" style="margin-top:14px">เลือกซื้อสินค้า</a>
      </div>`;
    return;
  }

  const dateStr = new Date(order.date).toLocaleString("th-TH", {
    dateStyle: "medium", timeStyle: "short",
  });

  wrap.innerHTML = `
    <div class="receipt-card" id="receiptCard">
      <div class="receipt-head">
        <h2>🌿 Fashion Shop</h2>
        <p>ใบเสร็จรับเงิน / Receipt</p>
      </div>
      <div class="receipt-meta">
        <div><span>Order ID</span><b>${order.id}</b></div>
        <div><span>วันที่</span><b>${dateStr}</b></div>
        <div><span>ลูกค้า</span><b>${order.customer}</b></div>
      </div>
      <div class="receipt-divider"></div>
      <table class="receipt-table">
        <thead><tr><th>สินค้า</th><th>ตัวเลือก</th><th>จำนวน</th><th>ราคา</th></tr></thead>
        <tbody>
          ${order.items.map(it => `
            <tr>
              <td>${it.name}</td>
              <td>${it.color} / ${it.size}</td>
              <td>x${it.qty}</td>
              <td>${money(it.price * it.qty)}</td>
            </tr>`).join("")}
        </tbody>
      </table>
      <div class="receipt-divider"></div>
      <div class="receipt-totals">
        <div><span>ยอดรวมสินค้า</span><span>${money(order.subtotal)}</span></div>
        ${order.coupon ? `<div><span>ส่วนลด (${order.coupon.code})</span><span>-${money(order.discount)}</span></div>` : ""}
        <div class="grand-total"><span>ยอดสุทธิ</span><span>${money(order.total)}</span></div>
      </div>
      <p class="thank-you">ขอบคุณที่อุดหนุน Fashion Shop 🙏</p>
    </div>
    <div class="receipt-actions no-print">
      <button class="btn outline" id="printBtn">🖨️ Print</button>
      <button class="btn" id="pdfBtn">⬇️ Save as PDF</button>
    </div>
  `;

  document.getElementById("printBtn").onclick = () => window.print();
  document.getElementById("pdfBtn").onclick = () => {
    toast("เลือก 'Save as PDF' ในหน้าต่างพิมพ์ที่เปิดขึ้นมาได้เลยค่ะ");
    setTimeout(() => window.print(), 600);
  };
}

document.addEventListener("DOMContentLoaded", initReceiptPage);
