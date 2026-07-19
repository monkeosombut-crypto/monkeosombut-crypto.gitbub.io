/* ==========================================================================
   data/products.js
   "ฐานข้อมูล" สินค้าเวอร์ชันเริ่มต้น (Mock DB)
   -------------------------------------------------------------------------
   ตอนนี้ข้อมูลถูกเก็บเป็น JS array ธรรมดา แล้ว seed เข้า localStorage
   (ดู initStorage() ใน js/app.js) เพื่อให้หน้า Admin เพิ่ม/แก้/ลบได้จริง
   โดยไม่ต้องมี backend

   เมื่อพร้อมต่อฐานข้อมูลจริง (เช่น MySQL ผ่าน REST API) ให้แทนที่ฟังก์ชัน
   getProducts()/saveProducts() ใน js/app.js ด้วย fetch() ไปยัง API ของคุณ
   โค้ดหน้าอื่น ๆ ทั้งหมดจะไม่ต้องแก้ เพราะเรียกผ่านฟังก์ชันกลางเสมอ
   ========================================================================== */

const CATEGORIES = [
  { key: "shirt",     label: "Shirts",       labelTh: "เสื้อ",         emoji: "👕" },
  { key: "pants",     label: "Pants",        labelTh: "กางเกง",        emoji: "👖" },
  { key: "shoes",     label: "Shoes",        labelTh: "รองเท้า",       emoji: "👟" },
  { key: "bag",       label: "Bags",         labelTh: "กระเป๋า",       emoji: "👜" },
  { key: "accessory", label: "Accessories",  labelTh: "เครื่องประดับ", emoji: "⌚" },
];

/* สีมาตรฐานของทั้งร้าน -> ใช้ทั้งเป็นวงกลมเลือกสี และเป็นสีพื้นหลังไอคอนสินค้า */
const COLOR_HEX = {
  White: "#FFFFFF", Black: "#222222", Gray: "#9AA5B1", Navy: "#2C3E67",
  Beige: "#D9C7A8", Olive: "#7C8B65", Red: "#C0504D", Sky: "#7FA8C9",
  Pink: "#E3A0AE", Brown: "#8B6B4A", Denim: "#5C7A99", Gold: "#C9A24B",
};

const PRODUCTS_SEED = [
  { id:"p01", category:"shirt", name:"Everyday Cotton Tee", nameTh:"เสื้อยืดคอตตอนเบสิค",
    price:290, originalPrice:null, colors:["White","Black","Gray","Navy"], sizes:["S","M","L","XL"],
    rating:4.5, reviews:128, stock:64, badge:"best",
    material:"Cotton 100%", description:"เสื้อยืดคอกลมทรงเบสิค ใส่ได้ทุกวัน เนื้อผ้าคอตตอนแท้ระบายอากาศดี ไม่ย้วยหลังซัก" },
  { id:"p02", category:"shirt", name:"Oxford Button Shirt", nameTh:"เสื้อเชิ้ตอ็อกซ์ฟอร์ด",
    price:590, originalPrice:690, colors:["White","Sky","Beige"], sizes:["S","M","L","XL"],
    rating:4.7, reviews:76, stock:31, badge:"sale",
    material:"Cotton Oxford", description:"เชิ้ตทรงคลาสสิก ผ้าอ็อกซ์ฟอร์ดหนาปานกลาง ใส่ทำงานหรือลำลองก็ได้" },
  { id:"p03", category:"shirt", name:"Fleece Pullover Hoodie", nameTh:"เสื้อฮู้ดกันหนาว",
    price:690, originalPrice:null, colors:["Black","Gray","Navy"], sizes:["S","M","L","XL"],
    rating:4.6, reviews:54, stock:40, badge:"new",
    material:"Cotton-Poly Fleece", description:"ฮู้ดเนื้อฟลีซหนานุ่ม กันหนาวดี มีกระเป๋าหน้าท้อง ทรงตรงใส่ได้ทั้งชายหญิง" },
  { id:"p04", category:"shirt", name:"Linen Short Sleeve Shirt", nameTh:"เสื้อเชิ้ตลินินแขนสั้น",
    price:490, originalPrice:null, colors:["Beige","White","Olive"], sizes:["S","M","L","XL"],
    rating:4.3, reviews:22, stock:18, badge:null,
    material:"Linen Blend", description:"เชิ้ตผ้าลินินแขนสั้น น้ำหนักเบา ระบายอากาศดี เหมาะกับหน้าร้อน" },

  { id:"p05", category:"pants", name:"Tapered Chino Pants", nameTh:"กางเกงชิโน่ทรงเข้ารูป",
    price:590, originalPrice:null, colors:["Beige","Navy","Black"], sizes:["28","30","32","34","36"],
    rating:4.6, reviews:61, stock:37, badge:null,
    material:"Cotton Twill", description:"กางเกงชิโน่ทรงเข้ารูปเล็กน้อย ใส่ทำงานหรือลำลองได้ทั้งคู่" },
  { id:"p06", category:"pants", name:"Relax Fit Denim", nameTh:"กางเกงยีนส์ทรงหลวม",
    price:690, originalPrice:790, colors:["Denim","Black"], sizes:["28","30","32","34","36"],
    rating:4.4, reviews:39, stock:22, badge:"sale",
    material:"Denim 98% Cotton", description:"ยีนส์ทรงหลวมสบาย ผ้าเดนิมหนาทนทาน ใส่ได้นาน" },
  { id:"p07", category:"pants", name:"Jogger Sweatpants", nameTh:"กางเกงโจ๊กเกอร์",
    price:490, originalPrice:null, colors:["Gray","Black","Navy"], sizes:["S","M","L","XL"],
    rating:4.8, reviews:95, stock:58, badge:"best",
    material:"Cotton Fleece", description:"โจ๊กเกอร์ขาจั๊ม เอวยางยืดปรับได้ ใส่สบายเหมือนใส่ชุดนอน แต่ออกไปข้างนอกได้" },
  { id:"p08", category:"pants", name:"Wide Leg Trousers", nameTh:"กางเกงขากว้าง",
    price:650, originalPrice:null, colors:["Black","Beige"], sizes:["S","M","L","XL"],
    rating:4.2, reviews:17, stock:14, badge:null,
    material:"Poly-Rayon", description:"กางเกงขากว้างทรงดรอป ให้บุคลิกดูสบายแต่ยังเรียบร้อย" },

  { id:"p09", category:"shoes", name:"Minimal Canvas Sneaker", nameTh:"รองเท้าผ้าใบมินิมอล",
    price:890, originalPrice:null, colors:["White","Black","Gray"], sizes:["39","40","41","42","43","44"],
    rating:4.5, reviews:110, stock:48, badge:null,
    material:"Canvas + Rubber Sole", description:"สนีกเกอร์ผ้าใบทรงเรียบ ใส่แมตช์ได้กับทุกชุด พื้นยางกันลื่น" },
  { id:"p10", category:"shoes", name:"Everyday Runner", nameTh:"รองเท้าวิ่งอเนกประสงค์",
    price:1290, originalPrice:null, colors:["Black","Navy","Red"], sizes:["39","40","41","42","43","44"],
    rating:4.7, reviews:66, stock:29, badge:"new",
    material:"Mesh + EVA Sole", description:"รองเท้าผ้าตาข่ายระบายอากาศ เบา ซับแรงกระแทกดี ใส่วิ่งหรือเดินได้ทั้งวัน" },
  { id:"p11", category:"shoes", name:"Classic Leather Loafer", nameTh:"รองเท้าหนังลอฟเฟอร์",
    price:1590, originalPrice:1790, colors:["Brown","Black"], sizes:["39","40","41","42","43","44"],
    rating:4.6, reviews:33, stock:16, badge:"sale",
    material:"Genuine Leather", description:"ลอฟเฟอร์หนังแท้ ทรงคลาสสิก ใส่ทำงานหรือออกงานได้อย่างเรียบร้อย" },
  { id:"p12", category:"shoes", name:"Slide Sandal", nameTh:"รองเท้าแตะสไลด์",
    price:390, originalPrice:null, colors:["Black","White","Gray"], sizes:["39","40","41","42","43","44"],
    rating:4.1, reviews:44, stock:52, badge:null,
    material:"EVA Foam", description:"รองเท้าแตะเนื้อ EVA เบา นุ่ม ใส่เดินในบ้านหรือออกไปซื้อของใกล้ ๆ" },

  { id:"p13", category:"bag", name:"Structured Tote Bag", nameTh:"กระเป๋าโทตทรงสวย",
    price:790, originalPrice:null, colors:["Beige","Black","Brown"], sizes:["Free Size"],
    rating:4.7, reviews:58, stock:26, badge:"best",
    material:"Canvas + PU Trim", description:"กระเป๋าโทตทรงคงตัว จุของได้เยอะ เหมาะกับการใช้งานประจำวัน" },
  { id:"p14", category:"bag", name:"City Backpack", nameTh:"กระเป๋าเป้เมือง",
    price:990, originalPrice:null, colors:["Black","Gray","Navy"], sizes:["Free Size"],
    rating:4.5, reviews:41, stock:33, badge:null,
    material:"Water-repellent Nylon", description:"เป้ทรงมินิมอล กันน้ำเบื้องต้น ช่องเก็บของหลายช่อง ใส่โน้ตบุ๊กได้" },
  { id:"p15", category:"bag", name:"Mini Crossbody Bag", nameTh:"กระเป๋าสะพายมินิ",
    price:550, originalPrice:null, colors:["Pink","Beige","Black"], sizes:["Free Size"],
    rating:4.4, reviews:29, stock:37, badge:"new",
    material:"PU Leather", description:"กระเป๋าสะพายใบเล็ก น้ำหนักเบา ใส่ของจำเป็นได้พอดี" },
  { id:"p16", category:"bag", name:"Canvas Weekender", nameTh:"กระเป๋าเดินทางผ้าแคนวาส",
    price:1190, originalPrice:1390, colors:["Olive","Beige","Black"], sizes:["Free Size"],
    rating:4.6, reviews:19, stock:12, badge:"sale",
    material:"Heavy Canvas", description:"กระเป๋าเดินทางใบใหญ่ เหมาะกับทริปสั้น ๆ 1-2 คืน ผ้าแคนวาสหนาทนทาน" },

  { id:"p17", category:"accessory", name:"Minimal Steel Watch", nameTh:"นาฬิกาสตีลมินิมอล",
    price:1490, originalPrice:null, colors:["Gold","Black","Gray"], sizes:["Free Size"],
    rating:4.8, reviews:47, stock:20, badge:"best",
    material:"Stainless Steel", description:"นาฬิกาหน้าปัดเรียบ สายสตีล กันน้ำเบื้องต้น ใส่ได้ทุกโอกาส" },
  { id:"p18", category:"accessory", name:"Wool Beanie", nameTh:"หมวกไหมพรม",
    price:250, originalPrice:null, colors:["Black","Gray","Beige","Navy"], sizes:["Free Size"],
    rating:4.3, reviews:35, stock:60, badge:null,
    material:"Acrylic Wool", description:"หมวกไหมพรมทรงเบสิค กันหนาว ใส่ได้ทั้งชายหญิง" },
  { id:"p19", category:"accessory", name:"Leather Belt", nameTh:"เข็มขัดหนัง",
    price:350, originalPrice:null, colors:["Brown","Black"], sizes:["Free Size"],
    rating:4.5, reviews:28, stock:45, badge:null,
    material:"Genuine Leather", description:"เข็มขัดหนังแท้ หัวเข็มขัดเรียบ ใส่ได้ทั้งลำลองและทำงาน" },
  { id:"p20", category:"accessory", name:"Everyday Sunglasses", nameTh:"แว่นกันแดดมินิมอล",
    price:490, originalPrice:590, colors:["Black","Brown"], sizes:["Free Size"],
    rating:4.2, reviews:16, stock:24, badge:"sale",
    material:"Acetate Frame", description:"แว่นกันแดดทรงเรียบ กันแดดกัน UV เหมาะกับทุกทรงหน้า" },
];
