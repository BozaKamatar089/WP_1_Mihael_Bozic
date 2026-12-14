// Dodaj zadatak
const modal = document.getElementById("taskModal");
const taskInput = document.getElementById("taskInput");

document.getElementById("addTaskBtn").addEventListener("click", () => {
    modal.style.display = "block";
    taskInput.value = "";
    taskInput.focus();
});

// Handle modal buttons
document.getElementById("modalAdd").addEventListener("click", () => {
    let text = taskInput.value.trim();
    if (text === "") return;

    const task = createTask(text);
    document.querySelector('[data-status="todo"] .taskList').appendChild(task);

    modal.style.display = "none";
});

document.getElementById("modalCancel").addEventListener("click", () => {
    modal.style.display = "none";
});


// Kreiraj novi zadatak
function createTask(text) {
    const task = document.createElement("div");
    task.classList.add("task");
    task.textContent = text;

    task.draggable = true;

    task.addEventListener("dragstart", () => {
        task.classList.add("dragging");
    });

    task.addEventListener("dragend", () => {
        task.classList.remove("dragging");
    });

    return task;
}

// Handle Drag & Drop
document.querySelectorAll(".taskList").forEach(list => {
    list.addEventListener("dragover", e => {
        e.preventDefault();
        const dragging = document.querySelector(".dragging");
        list.appendChild(dragging);
    });
});

// Ocisti plocu
const clearModal = document.getElementById("clearModal");

document.getElementById("clearBoardBtn").addEventListener("click", () => {
    clearModal.style.display = "block";
});

// “DA - Ocisti plocu” button
document.getElementById("clearYes").addEventListener("click", () => {
    document.querySelectorAll(".taskList").forEach(list => list.innerHTML = "");
    clearModal.style.display = "none";
});

// “NE – Cancel” button
document.getElementById("clearNo").addEventListener("click", () => {
    clearModal.style.display = "none";
});

// Zatvori van modala
window.addEventListener("click", e => {
    if (e.target === clearModal) {
        clearModal.style.display = "none";
    }
});

// Snimi plocu kao PNG
document.getElementById("saveBoardBtn").addEventListener("click", () => {
    html2canvas(document.body).then(canvas => {
        const link = document.createElement("a");
        link.download = "kanban_board.png";
        link.href = canvas.toDataURL();
        link.click();
    }).catch(() => {
        alert("Snimanje Kanban ploče kao PNG-a nije uspjelo.");
    });
});

window.addEventListener("click", e => {
    if (e.target === modal) {
        modal.style.display = "none";
    }
});

// PDF izvoz prema primjeru s Bingo stranice.
document.getElementById("savePdfBtn").addEventListener("click", () => {
  html2canvas(document.querySelector(".board"), { scale: 2 }).then(snimak => {
    return html2pdf().set({
      margin: 8,
      filename: "Kanban.pdf",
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
