/* ==========================================================================
   js/auth.js — login.html และ register.html
   -------------------------------------------------------------------------
   หมายเหตุ: ระบบสมาชิกนี้เก็บข้อมูลใน localStorage ของเบราว์เซอร์เท่านั้น
   เหมาะสำหรับ demo/ทดสอบ UI เท่านั้น ห้ามใช้กับข้อมูลผู้ใช้จริงหรือรหัสผ่านจริง
   เมื่อขึ้นระบบจริงต้องเปลี่ยนไปเรียก API หลังบ้านที่เข้ารหัสรหัสผ่านอย่างปลอดภัย
   ========================================================================== */

function initLoginForm(){
  const form = document.getElementById("loginForm");
  if(!form) return;
  form.onsubmit = (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const remember = document.getElementById("remember").checked;
    const errorEl = document.getElementById("formError");

    const user = getUsers().find(u => u.email.toLowerCase() === email && u.password === password);
    if(!user){
      errorEl.textContent = "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
      return;
    }
    setCurrentUser({ name:user.name, email:user.email, isAdmin: !!user.isAdmin }, remember);
    toast(`ยินดีต้อนรับ ${user.name} ✓`);
    location.href = user.isAdmin ? "admin.html" : "index.html";
  };
}

function initRegisterForm(){
  const form = document.getElementById("registerForm");
  if(!form) return;
  form.onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirmPassword").value;
    const errorEl = document.getElementById("formError");

    if(password !== confirm){
      errorEl.textContent = "รหัสผ่านทั้งสองช่องไม่ตรงกัน";
      return;
    }
    const users = getUsers();
    if(users.some(u => u.email.toLowerCase() === email)){
      errorEl.textContent = "อีเมลนี้ถูกใช้สมัครสมาชิกไปแล้ว";
      return;
    }
    users.push({ name, email, password, isAdmin:false });
    saveUsers(users);
    toast("สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ ✓");
    location.href = "login.html";
  };
}

document.addEventListener("DOMContentLoaded", () => {
  initLoginForm();
  initRegisterForm();
});
