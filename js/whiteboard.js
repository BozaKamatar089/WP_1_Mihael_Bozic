// ====== Prikupi sve DOM elemente ======
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const colorPicker = document.getElementById("colorPicker");
const brushSize = document.getElementById("brushSize");
const clearBtn = document.getElementById("clearBtn");
const saveBtn = document.getElementById("saveBtn");
const eraserBtn = document.getElementById("eraserBtn");

// ====== Pocetne postavke ======
let drawing = false;
let currentColor = colorPicker.value;
let isErasing = false;

// ====== Funkcije crtanja ======
function startDraw(e) {
  drawing = true;
  draw(e);
}

function endDraw() {
  drawing = false;
  ctx.beginPath();
}

function draw(e) {
  if (!drawing) return;

  const rect = canvas.getBoundingClientRect();

  // Prilagodite polozaj misa velicini ploce
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const clientX = e.clientX || e.touches?.[0]?.clientX;
  const clientY = e.clientY || e.touches?.[0]?.clientY;

  const x = (clientX - rect.left) * scaleX;
  const y = (clientY - rect.top) * scaleY;

  ctx.lineWidth = brushSize.value;
  ctx.lineCap = "round";
  ctx.strokeStyle = isErasing ? "#FFFFFF" : currentColor;

  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
}

// ====== Mouse Events ======
canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mouseup", endDraw);
canvas.addEventListener("mousemove", draw);

// ====== Touch Events (mobile/tablet) ======
canvas.addEventListener("touchstart", startDraw);
canvas.addEventListener("touchmove", (e) => {
  draw(e);
  e.preventDefault();
});
canvas.addEventListener("touchend", endDraw);

// ====== Toolbar Logic ======
colorPicker.addEventListener("input", () => {
  currentColor = colorPicker.value;
  isErasing = false;
});

eraserBtn.addEventListener("click", () => {
  isErasing = !isErasing;
  eraserBtn.textContent = isErasing ? "Piši" : "Briši";
});

clearBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

saveBtn.addEventListener("click", () => {
  const image = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = image;
  link.download = "moj_crtez.png";
  link.click();
});

// PDF izvoz prema primjeru s Bingo stranice.
document.getElementById("savePdfBtn").addEventListener("click", () => {
  html2canvas(canvas, { scale: 2 }).then(snimak => {
    return html2pdf().set({
      margin: 8,
      filename: "Whiteboard.pdf",
      image: { type: "jpeg", quality: 0.98 },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: snimak.width >= snimak.height ? "landscape" : "portrait"
      }
    }).from(snimak, "canvas").save();
  }).catch(() => {
    alert("Snimanje PDF-a nije uspjelo.");
  });
});

// Otvaranje i zatvaranje prozora prema primjeru Kanban modala.
const mailModal = document.getElementById("mailModal");
const mailForm = document.getElementById("mailForm");
const mailAddress = document.getElementById("mailAddress");
const openMailBtn = document.getElementById("openMailBtn");
const sadrzajStranice = document.querySelectorAll("body > header, body > main, body > article, body > footer");

openMailBtn.addEventListener("click", () => {
  mailForm.reset();
  mailModal.style.display = "block";
  sadrzajStranice.forEach(el => { el.inert = true; });
  mailAddress.focus();
});

function zatvoriMailModal() {
  mailModal.style.display = "none";
  sadrzajStranice.forEach(el => { el.inert = false; });
  openMailBtn.focus();
}

document.getElementById("cancelMailBtn").addEventListener("click", zatvoriMailModal);

mailModal.addEventListener("click", e => {
  if (e.target === mailModal) zatvoriMailModal();
});

mailModal.addEventListener("keydown", e => {
  if (e.key === "Escape") zatvoriMailModal();
});

mailForm.addEventListener("submit", e => {
  e.preventDefault();
  const [korisnik, domena] = mailAddress.value.trim().split("@");
  const adresa = encodeURIComponent(korisnik) + "@" + domena;
  const link = document.createElement("a");
  link.href = "mailto:" + adresa + "?subject=" + encodeURIComponent(document.title);
  link.click();
  zatvoriMailModal();
});
