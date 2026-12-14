// Dodavanje, brisanje i pomjeranje prilagođeni su iz Vision Boarda.

// Odaberi glavni element
const board = document.getElementById("board");
const odabirRibe = document.getElementById("odabirRibe");
const odabirDekoracije = document.getElementById("odabirDekoracije");
const dodajRibu = document.getElementById("dodajRibu");
const dodajDekoraciju = document.getElementById("dodajDekoraciju");
const clearBtn = document.getElementById("clearBtn");

function keepOnBoard(el, left = el.offsetLeft, top = el.offsetTop) {
  const maxLeft = Math.max(0, board.clientWidth - el.offsetWidth);
  const maxTop = Math.max(0, board.clientHeight - el.offsetHeight);
  el.style.left = Math.max(0, Math.min(left, maxLeft)) + "px";
  el.style.top = Math.max(0, Math.min(top, maxTop)) + "px";
}

// ======= Usluzni program za stvaranje stavki koje se mogu povlaciti i brisati =======
function makeDraggable(el) {
  let offsetX, offsetY;
  let pointerId = null;

  // Kreiranje delete (X) button
  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.textContent = "×";
  delBtn.className = "delete-btn";
  delBtn.setAttribute("aria-label", "Izbriši stavku " + el.querySelector("img").alt);
  el.appendChild(delBtn);

  // Brisanje elementa na click
  delBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    el.remove();
  });

  // logika povlacenja
  el.addEventListener("pointerdown", dragStart);

  function dragStart(e) {
    if (e.target === delBtn || e.button !== 0 || !e.isPrimary || pointerId !== null) return;
    const rect = el.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    pointerId = e.pointerId;
    el.classList.add("dragging");
    // Zadržava povlačenje i kad pokazivač izađe izvan stavke.
    el.setPointerCapture(pointerId);
    document.addEventListener("pointermove", drag);
    document.addEventListener("lostpointercapture", dragEnd);
  }

  function drag(e) {
    if (e.pointerId !== pointerId) return;
    const rect = board.getBoundingClientRect();
    keepOnBoard(el, e.clientX - rect.left - offsetX, e.clientY - rect.top - offsetY);
  }

  function dragEnd(e) {
    if (e.pointerId !== pointerId) return;
    document.removeEventListener("pointermove", drag);
    document.removeEventListener("lostpointercapture", dragEnd);
    el.classList.remove("dragging");
    pointerId = null;
  }
}

// Dodaj odabranu sliku kao zasebnu stavku.
function dodajSliku(select, vrsta) {
  const opcija = select.selectedOptions[0];
  const div = document.createElement("div");
  div.classList.add("akvarijum-stavka", vrsta, opcija.value);
  const img = document.createElement("img");
  img.src = "slike/" + opcija.value + ".png";
  img.alt = opcija.textContent;
  img.draggable = false;
  div.appendChild(img);
  makeDraggable(div);
  board.appendChild(div);

  // Dekoracije u početku stoje na pijesku, a ribe su raspoređene u vodi.
  const left = Math.random() * Math.max(0, board.clientWidth - div.offsetWidth);
  const top = vrsta === "dekoracija"
    ? board.clientHeight * 0.96 - div.offsetHeight
    : Math.random() * Math.max(0, board.clientHeight * 0.82 - div.offsetHeight);
  keepOnBoard(div, left, top);
}

dodajRibu.addEventListener("click", () => dodajSliku(odabirRibe, "riba"));
dodajDekoraciju.addEventListener("click", () => dodajSliku(odabirDekoracije, "dekoracija"));

window.addEventListener("resize", () => {
  board.querySelectorAll(":scope > div").forEach(el => keepOnBoard(el));
});

// Očisti samo stavke s ploče. Pozadinski slojevi su izvan #board.
clearBtn.addEventListener("click", () => {
  if (board.children.length && confirm("Očistiti akvarijum?")) {
    board.innerHTML = "";
  }
});

const akvarijum = document.querySelector(".akvarijum");
const voda = akvarijum.querySelector(".wrapper");
const bojaVode = document.getElementById("bojaVode");

bojaVode.addEventListener("input", () => {
  voda.style.setProperty("--boja-vode", bojaVode.value);
});

function snimiAkvarijum() {
  const animiraniSelektor = ".wrapper > div, .riba img";
  const transformacije = Array.from(akvarijum.querySelectorAll(animiraniSelektor), el => getComputedStyle(el).transform);
  const boja = bojaVode.value;

  return html2canvas(akvarijum, {
    scale: 2,
    ignoreElements: el => el.classList.contains("delete-btn"),
    onclone: kopija => {
      const pozadina = kopija.querySelector(".akvarijum .wrapper");
      pozadina.style.background = "linear-gradient(180deg, #04fafd, " + boja + " 45%, #030423)";
      const pijesak = kopija.querySelector(".akvarijum .pijesak");
      pijesak.style.background = "linear-gradient(180deg, #e6ca92, #c6a16c 55%, #9e744a)";
      pijesak.style.boxShadow = "none";

      kopija.querySelector(".akvarijum").querySelectorAll(animiraniSelektor).forEach((el, index) => {
        el.style.animation = "none";
        el.style.transform = transformacije[index];
      });
    }
  });
}

// PNG izvoz prema primjeru Kanban ploče.
document.getElementById("savePngBtn").addEventListener("click", () => {
  snimiAkvarijum().then(snimak => {
    const link = document.createElement("a");
    link.download = "Akvarijum.png";
    link.href = snimak.toDataURL("image/png");
    link.click();
  }).catch(() => {
    alert("Snimanje PNG-a nije uspjelo.");
  });
});

// PDF izvoz prema primjeru s Bingo stranice.
document.getElementById("savePdfBtn").addEventListener("click", () => {
  snimiAkvarijum().then(snimak => {
    const polozenaStranica = snimak.width >= snimak.height;
    const sirinaPapira = polozenaStranica ? 297 : 210;
    const visinaPapira = polozenaStranica ? 210 : 297;
    // Na uskom ekranu ostavi više prostora sa strana da cijela slika stane na A4.
    const sirinaSlike = Math.min(sirinaPapira - 16, (visinaPapira - 17) * snimak.width / snimak.height);
    const bocnaMargina = (sirinaPapira - sirinaSlike) / 2;

    return html2pdf().set({
      margin: [8, bocnaMargina],
      filename: "Akvarijum.pdf",
      image: { type: "jpeg", quality: 0.98 },
      jsPDF: { unit: "mm", format: "a4", orientation: polozenaStranica ? "landscape" : "portrait" }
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
