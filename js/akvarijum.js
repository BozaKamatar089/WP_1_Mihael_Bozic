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
