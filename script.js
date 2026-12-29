// ===== এখানে নিজের ইভেন্টের তথ্য বদলান =====
const CONFIG = {
  tagline: "Build. Compete. Connect. Celebrate.",
  university: "Department of SWE, Daffodil International University",
  date: "27 JANUARY 2027",
  logo: "logo.png",   // এই নামে logo ফাইল পাশে রাখলে card-এ দেখাবে
  bg: "#f7f7f2",      // card-এর background
  dark: "#161616",    // কালো লেখা
  blue: "#3b73bf",    // নীল
  yellow: "#fde45c",  // হলুদ
  lime: "#b8f566"     // তারিখের badge-এর রং
};

const $ = id => document.getElementById(id);
const canvas = $("card"), ctx = canvas.getContext("2d");
let photo = null, logo = null, offX = 0, offY = 0, drag = null;

// ছবি বসার জায়গা (x, y, চওড়া, উচ্চতা)
const BOX = { x: 220, y: 530, w: 640, h: 560 };

// লম্বা লেখা হলে font ছোট করে জায়গায় ধরায়
function text(str, y, size, color, weight = 700, max = 960, x = 540) {
  do { ctx.font = `${weight} ${size}px 'Space Grotesk', sans-serif`; size -= 2; }
  while (ctx.measureText(str).width > max && size > 18);
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.fillText(str, x, y);
}

// কালো border-সহ গোল কোণার বাক্স
function box(x, y, w, h, r, color) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = CONFIG.dark;
  ctx.stroke();
}

// একটা অক্ষর/চিহ্ন দিয়ে doodle
function doodle(ch, x, y, size, color) {
  ctx.font = `700 ${size}px sans-serif`;
  ctx.textAlign = "center";
  ctx.lineWidth = 7;
  ctx.strokeStyle = CONFIG.dark;
  ctx.strokeText(ch, x, y);
  ctx.fillStyle = color;
  ctx.fillText(ch, x, y);
}

// পুরো card আঁকার function
function draw() {
  ctx.fillStyle = CONFIG.bg;
  ctx.fillRect(0, 0, 1080, 1350);

  // হালকা grid
  ctx.fillStyle = "#e6e6df";
  for (let x = 0; x < 1080; x += 54) ctx.fillRect(x, 0, 2, 1350);
  for (let y = 0; y < 1350; y += 54) ctx.fillRect(0, y, 1080, 2);

  // নীল বৃত্তের লাইন
  ctx.lineWidth = 4;
  ctx.strokeStyle = CONFIG.blue;
  ctx.beginPath();
  ctx.arc(900, 900, 420, 0, Math.PI * 2);
  ctx.stroke();

  if (logo) {
    const h = 90, w = logo.width * h / logo.height;
    ctx.drawImage(logo, 50, 40, w, h);
  }

  // তারিখের badge
  ctx.save();
  ctx.translate(850, 85);
  ctx.rotate(-0.05);
  box(-170, -36, 340, 72, 36, CONFIG.lime);
  text(CONFIG.date, 11, 32, CONFIG.dark, 700, 300, 0);
  ctx.restore();

  // বড় heading
  text("SWE-DAY", 340, 250, CONFIG.dark);
  text("2027", 510, 210, CONFIG.blue);

  // doodle গুলো
  doodle("★", 110, 640, 100, CONFIG.yellow);
  doodle("♫", 970, 640, 130, "#ff8a84");
  doodle("♥", 970, 1040, 120, "#ff8a84");
  box(45, 900, 140, 110, 14, "#14213d");
  doodle(">_", 110, 975, 54, CONFIG.lime);

  // ছবি
  box(BOX.x + 14, BOX.y + 14, BOX.w, BOX.h, 36, CONFIG.dark); // shadow
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(BOX.x, BOX.y, BOX.w, BOX.h, 36);
  ctx.fillStyle = "#dce7fb";
  ctx.fill();
  ctx.clip();
  if (photo) {
    const s = Math.max(BOX.w / photo.width, BOX.h / photo.height) * $("zoom").value;
    const w = photo.width * s, h = photo.height * s;
    const mx = (w - BOX.w) / 2, my = (h - BOX.h) / 2;
    offX = Math.max(-mx, Math.min(mx, offX));
    offY = Math.max(-my, Math.min(my, offY));
    ctx.drawImage(photo, BOX.x - mx + offX, BOX.y - my + offY, w, h);
  } else {
    text("Add your photo", 825, 52, CONFIG.blue);
  }
  ctx.restore();
  ctx.lineWidth = 6;
  ctx.strokeStyle = CONFIG.dark;
  ctx.beginPath();
  ctx.roundRect(BOX.x, BOX.y, BOX.w, BOX.h, 36);
  ctx.stroke();

  text($("name").value.trim() || "Your Name", 1172, 68, CONFIG.dark);
  const batch = $("batch").value.trim();
  box(246, 1194, 600, 62, 31, CONFIG.dark);
  box(240, 1188, 600, 62, 31, CONFIG.yellow);
  text((batch ? batch + " | " : "") + $("role").value, 1231, 36, CONFIG.dark, 700, 560);
  text(CONFIG.tagline, 1295, 36, CONFIG.blue);
  text(CONFIG.university, 1332, 28, CONFIG.dark, 500);
}

// ফাইল থেকে ছবি নেওয়া
$("photo").onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => { photo = img; offX = offY = 0; $("zoom").value = 1; draw(); };
  img.onerror = () => alert("This file could not be opened. Please choose a JPG or PNG photo.");
  img.src = URL.createObjectURL(file);
};

["zoom", "name", "batch", "role"].forEach(id => $(id).oninput = draw);

// আঙুল/মাউস দিয়ে ছবি সরানো
canvas.onpointerdown = e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); };
canvas.onpointermove = e => {
  if (!drag) return;
  const k = canvas.width / canvas.clientWidth;
  offX += (e.clientX - drag[0]) * k;
  offY += (e.clientY - drag[1]) * k;
  drag = [e.clientX, e.clientY];
  draw();
};
canvas.onpointerup = canvas.onpointercancel = () => drag = null;

// PNG হিসেবে download
$("save").onclick = () => {
  if (!photo) { alert("Add your photo first."); return; }
  canvas.toBlob(blob => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "swe-day-2027-photocard.png";
    a.click();
    party();
  });
};

// logo শুধু live site-এ load হবে (local file-এ load করলে download আটকে যায়)
if (location.protocol.startsWith("http")) {
  const img = new Image();
  img.onload = () => { logo = img; draw(); };
  img.src = CONFIG.logo;
}

// ===== নতুন feature =====

// ইভেন্ট শুরুর সময় (সাল-মাস-দিন T ঘণ্টা:মিনিট, +06:00 = বাংলাদেশ সময়)
const EVENT_TIME = new Date("2027-01-27T00:00:00+06:00");

// live countdown, প্রতি সেকেন্ডে update হয়
function tick() {
  const t = Math.max(0, Math.floor((EVENT_TIME - Date.now()) / 1000));
  const parts = { Days: Math.floor(t / 86400), Hours: Math.floor(t / 3600) % 24, Minutes: Math.floor(t / 60) % 60, Seconds: t % 60 };
  $("timer").innerHTML = Object.entries(parts).map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join("");
}
tick();
setInterval(tick, 1000);

// card এর রং। নতুন theme লাগলে আরেক লাইন যোগ করুন: [নাম, background, মূল রং]
const THEMES = [
  ["Classic", "#f7f7f2", "#3b73bf"],
  ["Mint", "#e9fbef", "#12805c"],
  ["Pink", "#fff0f5", "#c2366b"],
  ["Lavender", "#f2efff", "#5b45c9"]
];
THEMES.forEach(([name, bg, main]) => {
  const b = document.createElement("button");
  b.type = "button";
  b.title = name;
  b.setAttribute("aria-label", name + " theme");
  b.style.background = main;
  b.onclick = () => { CONFIG.bg = bg; CONFIG.blue = main; draw(); };
  $("themes").appendChild(b);
});

function party() {
  if (window.confetti) confetti({ particleCount: 150, spread: 80, origin: { y: .7 }, disableForReducedMotion: true });
}

// mobile থেকে সরাসরি Facebook/WhatsApp-এ share
$("share").onclick = () => {
  if (!photo) { alert("Add your photo first."); return; }
  canvas.toBlob(async blob => {
    const files = [new File([blob], "swe-day-2027.png", { type: "image/png" })];
    if (!navigator.canShare || !navigator.canShare({ files })) {
      alert("Sharing is not supported in this browser. Please download the card instead.");
      return;
    }
    try { await navigator.share({ files }); party(); } catch (e) { /* user বাতিল করলে কিছু হবে না */ }
  });
};

// post এর caption copy
$("copy").onclick = async () => {
  const caption = "I'm excited to be joining SWE-DAY 2027 as " + ($("role").value) + "! 🚀\n📅 27 January 2027\n#SWEDay2027 #DIU";
  try { await navigator.clipboard.writeText(caption); $("copy").textContent = "Caption copied"; }
  catch (e) { prompt("Copy this caption:", caption); }
  setTimeout(() => $("copy").textContent = "Copy caption", 2000);
};

// Messenger/Facebook/Instagram-এর ভেতরে খুললে সতর্কবার্তা দেখায়
if (/FBAN|FBAV|FB_IAB|Messenger|Instagram/i.test(navigator.userAgent)) {
  const note = document.createElement("div");
  note.textContent = "For download to work, tap the ⋮ menu and choose \"Open in browser\".";
  note.style.cssText = "background:#fde45c;color:#161616;border:2px solid #161616;border-radius:12px;padding:12px;margin-bottom:16px;font-weight:700;text-align:center";
  document.body.prepend(note);
}
draw();
// font load হওয়ার পর আবার আঁকা
document.fonts.load("700 40px 'Space Grotesk'").then(draw);
document.fonts.load("500 40px 'Space Grotesk'").then(draw);
