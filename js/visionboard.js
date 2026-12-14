// ======= Vision Board Logic =======

// Odaberi glavni element
const board = document.getElementById("board");
const addNoteBtn = document.getElementById("addNoteBtn");
const addImageBtn = document.getElementById("addImageBtn");
const addQuoteBtn = document.getElementById("addQuoteBtn");
const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");

// Boje za ljepljive bilješke
const colors = ["color1", "color2", "color3", "color4", "color5", "color6"];

// Primjeri slika i citata
const sampleImages = [
  "slike/slika1.png",
  "slike/slika2.png",
  "slike/slika3.png",
  "slike/slika4.png"
];

const sampleQuotes = [
  "“Svaka dovoljno napredna tehnologija jednaka je magiji.” –Arthur C. Clarke ",
  "“Tehnologija je riječ koja opisuje nešto što još ne funkcionira.” - Douglas Adams",
  "“Ne osnivate zajednice. Zajednice već postoje. Pitanje koje treba postaviti je kako im možete pomoći da budu bolje.”– Mark Zuckerberg"
];

function keepOnBoard(el, left = el.offsetLeft, top = el.offsetTop) {
  const maxLeft = Math.max(0, board.clientWidth - el.offsetWidth);
  const maxTop = Math.max(0, board.clientHeight - el.offsetHeight);
  el.style.left = Math.max(0, Math.min(left, maxLeft)) + "px";
  el.style.top = Math.max(0, Math.min(top, maxTop)) + "px";
}

// ======= Usluzni program za stvaranje stavki koje se mogu povlaciti i brisati =======
function makeDraggable(el) {
  let offsetX, offsetY;

  // Kreiranje delete (X) button
  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.contentEditable = "false";
  delBtn.textContent = "📌";
  delBtn.className = "delete-btn";
  el.appendChild(delBtn);

  // Brisanje elementa na click
  delBtn.addEventListener("click", (e) => {
    e.stopPropagation(); // prevent starting drag
    el.remove();
  });

  // logika povlacenja
  el.addEventListener("mousedown", dragStart);
  el.addEventListener("input", () => keepOnBoard(el));
  el.querySelector("img")?.addEventListener("load", () => keepOnBoard(el));

  function dragStart(e) {
    if (e.target === delBtn) return; // preskoci povlacenja ako se klikne X
    offsetX = e.clientX - el.offsetLeft;
    offsetY = e.clientY - el.offsetTop;
    document.addEventListener("mousemove", drag);
    document.addEventListener("mouseup", dragEnd);
  }

  function drag(e) {
    e.preventDefault();
    keepOnBoard(el, e.clientX - offsetX, e.clientY - offsetY);
  }

  function dragEnd() {
    document.removeEventListener("mousemove", drag);
    document.removeEventListener("mouseup", dragEnd);
  }
}

// ======= Dodaj Post It =======
addNoteBtn.addEventListener("click", () => {
  const note = document.createElement("div");
  note.className = "note " + colors[Math.floor(Math.random() * colors.length)];
  note.contentEditable = "true";
  note.style.left = Math.random() * 500 + "px";
  note.style.top = Math.random() * 300 + "px";
  note.textContent = "Napiši nešto...";
  makeDraggable(note);
  board.appendChild(note);
  keepOnBoard(note);
});

// ======= Dodatj sliku =======
addImageBtn.addEventListener("click", () => {
  const div = document.createElement("div");
  div.className = "pinned-img";
  div.style.left = Math.random() * 400 + "px";
  div.style.top = Math.random() * 250 + "px";
  const img = document.createElement("img");
  img.src = sampleImages[Math.floor(Math.random() * sampleImages.length)];
  div.appendChild(img);
  makeDraggable(div);
  board.appendChild(div);
  keepOnBoard(div);
});

// ======= Dodaj citat =======
addQuoteBtn.addEventListener("click", () => {
  const q = document.createElement("div");
  q.className = "quote";
  q.textContent = sampleQuotes[Math.floor(Math.random() * sampleQuotes.length)];
  q.style.left = Math.random() * 400 + "px";
  q.style.top = Math.random() * 250 + "px";
  q.contentEditable = "true";
  makeDraggable(q);
  board.appendChild(q);
  keepOnBoard(q);
});

// ======= Snimi Visual Board =======
saveBtn.addEventListener("click", saveBoard);

function saveBoard() {
  const items = [];
  document.querySelectorAll("#board > div").forEach((el) => {
    const data = {
      type: el.classList.contains("note")
        ? "note"
        : el.classList.contains("quote")
        ? "quote"
        : "image",
      className: el.className,
      html: el.innerHTML,
      left: el.style.left,
      top: el.style.top,
    };
    items.push(data);
  });
  localStorage.setItem("visionBoardItems", JSON.stringify(items));
  alert("Board saved!");
}

// ======= Ucitaj Visual Board =======
function loadBoard() {
  const data = localStorage.getItem("visionBoardItems");
  if (!data) return;
  const items = JSON.parse(data);
  items.forEach((item) => {
    const div = document.createElement("div");
    div.className = item.className;
    div.style.left = item.left;
    div.style.top = item.top;
    div.innerHTML = item.html;
    div.querySelectorAll(".delete-btn").forEach(button => button.remove());
    if (item.type !== "image") div.contentEditable = "true";
    makeDraggable(div);
    board.appendChild(div);
    keepOnBoard(div);
  });
}
loadBoard();

window.addEventListener("resize", () => {
  board.querySelectorAll(":scope > div").forEach(el => keepOnBoard(el));
});

// ======= Ocisti Visual Board =======
clearBtn.addEventListener("click", () => {
  if (confirm("Clear the board?")) {
    board.innerHTML = "";
    localStorage.removeItem("visionBoardItems");
  }
});

// PDF izvoz prema primjeru s Bingo stranice.
document.getElementById("savePdfBtn").addEventListener("click", () => {
  html2canvas(board, { scale: 2, ignoreElements: el => el.classList.contains("delete-btn") }).then(snimak => {
    return html2pdf().set({
      margin: 8,
      filename: "Vision-Board.pdf",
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
