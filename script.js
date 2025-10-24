let patients = JSON.parse(localStorage.getItem("patients") || "[]");
const queueTable = document.querySelector("#queueTable tbody");
const form = document.getElementById("addForm");
const searchId = document.getElementById("searchId");
const searchName = document.getElementById("searchName");
const queueCount = document.getElementById("queueCount");
const msg = document.getElementById("formMsg");

// Render queue
function render() {
  queueTable.innerHTML = "";
  let filtered = patients.filter(p =>
    (!searchId.value || p.id.toLowerCase().includes(searchId.value.toLowerCase())) &&
    (!searchName.value || p.name.toLowerCase().includes(searchName.value.toLowerCase()))
  );

  if (filtered.length === 0) {
    document.getElementById("emptyMsg").style.display = "block";
  } else {
    document.getElementById("emptyMsg").style.display = "none";
  }

  filtered.forEach((p, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td>${p.id}</td>
      <td>${p.name}</td>
      <td>${p.age}</td>
      <td class="priority-${p.priority}">${priorityLabel(p.priority)}</td>
      <td>${p.notes}</td>
      <td>
        <button onclick="editPatient('${p.id}')" class="btn">✏️</button>
        <button onclick="deletePatient('${p.id}')" class="btn warn">🗑️</button>
      </td>`;
    queueTable.appendChild(tr);
  });
  queueCount.textContent = patients.length;
  localStorage.setItem("patients", JSON.stringify(patients));
}

function priorityLabel(level) {
  return level === "1" ? "High" : level === "2" ? "Medium" : "Low";
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const id = document.getElementById("patientId").value || `P${Date.now()}`;
  const name = document.getElementById("patientName").value.trim();
  const age = document.getElementById("patientAge").value;
  const priority = document.getElementById("patientPriority").value;
  const notes = document.getElementById("patientNotes").value;

  if (!name || !age) return alert("Please fill all required fields");

  patients.push({ id, name, age, priority, notes });
  form.reset();
  showMsg("Patient added successfully!");
  render();
});

document.getElementById("treatBtn").onclick = () => {
  if (patients.length === 0) return alert("No patients to treat!");
  patients.sort((a, b) => a.priority - b.priority);
  const next = patients.shift();
  alert(`Treating patient: ${next.name} (ID: ${next.id})`);
  render();
};

document.getElementById("exitBtn").onclick = () => {
  if (confirm("Exit will clear all data. Continue?")) {
    localStorage.clear();
    patients = [];
    render();
    showMsg("Session ended. Refresh to restart.");
  }
};

document.getElementById("clearSearch").onclick = () => {
  searchId.value = "";
  searchName.value = "";
  render();
};

function editPatient(id) {
  const p = patients.find(x => x.id === id);
  if (!p) return;
  document.getElementById("editId").value = p.id;
  document.getElementById("editName").value = p.name;
  document.getElementById("editAge").value = p.age;
  document.getElementById("editPriority").value = p.priority;
  document.getElementById("editNotes").value = p.notes;
  document.getElementById("editModal").style.display = "flex";
}

function deletePatient(id) {
  if (confirm("Delete this patient?")) {
    patients = patients.filter(p => p.id !== id);
    render();
    showMsg("Patient deleted.");
  }
}

document.getElementById("cancelEdit").onclick = () => {
  document.getElementById("editModal").style.display = "none";
};

document.getElementById("editForm").onsubmit = e => {
  e.preventDefault();
  const id = document.getElementById("editId").value;
  const p = patients.find(x => x.id === id);
  if (!p) return;
  p.name = document.getElementById("editName").value;
  p.age = document.getElementById("editAge").value;
  p.priority = document.getElementById("editPriority").value;
  p.notes = document.getElementById("editNotes").value;
  document.getElementById("editModal").style.display = "none";
  render();
  showMsg("Patient updated successfully!");
};

function showMsg(text) {
  msg.textContent = text;
  setTimeout(() => msg.textContent = "", 2500);
}

render();