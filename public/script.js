const API_BASE = "/patients";

const tableBody = document.getElementById("patientTableBody");
const emptyState = document.getElementById("emptyState");
const patientCount = document.getElementById("patientCount");
const statusMessage = document.getElementById("statusMessage");

const addPanel = document.getElementById("addPanel");
const toggleFormBtn = document.getElementById("toggleFormBtn");
const cancelFormBtn = document.getElementById("cancelFormBtn");
const patientForm = document.getElementById("patientForm");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const patientIdField = document.getElementById("patientId");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearch");

let editingId = null;

// ---------- helpers ----------

function showStatus(message, type = "success") {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
  clearTimeout(showStatus._t);
  showStatus._t = setTimeout(() => {
    statusMessage.classList.add("hidden");
  }, 3500);
}

function openForm(patient = null) {
  addPanel.classList.remove("hidden");
  if (patient) {
    formTitle.textContent = "Edit patient";
    submitBtn.textContent = "Update patient";
    editingId = patient._id || patient.id;
    patientIdField.value = editingId;
    document.getElementById("fsName").value = patient.fs_name || "";
    document.getElementById("lsName").value = patient.ls_name || "";
    document.getElementById("age").value = patient.age || "";
    document.getElementById("gender").value = patient.gender || "";
    document.getElementById("phone").value = patient.phone || "";
    document.getElementById("disease").value = patient.disease || "";
    document.getElementById("appointment").value = patient.appointment
      ? patient.appointment.slice(0, 10)
      : "";
  } else {
    formTitle.textContent = "New patient";
    submitBtn.textContent = "Save patient";
    editingId = null;
    patientForm.reset();
    patientIdField.value = "";
  }
  document.getElementById("fsName").focus();
}

function closeForm() {
  addPanel.classList.add("hidden");
  patientForm.reset();
  editingId = null;
}

function renderPatients(patients) {
  tableBody.innerHTML = "";

  if (!patients || patients.length === 0) {
    emptyState.classList.remove("hidden");
    patientCount.textContent = "0 patients on file";
    return;
  }

  emptyState.classList.add("hidden");
  patientCount.textContent = `${patients.length} patient${patients.length === 1 ? "" : "s"} on file`;

  patients.forEach((patient) => {
    const id = patient._id || patient.id;
    const fullName = `${patient.fs_name || ""} ${patient.ls_name || ""}`.trim() || "—";
    const appt = patient.appointment ? formatDate(patient.appointment) : "—";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td data-label="Name" class="patient-name">${escapeHtml(fullName)}</td>
      <td data-label="Age">${escapeHtml(String(patient.age ?? "—"))}</td>
      <td data-label="Gender">${escapeHtml(patient.gender || "—")}</td>
      <td data-label="Phone">${escapeHtml(patient.phone || "—")}</td>
      <td data-label="Diagnosis">${escapeHtml(patient.disease || "—")}</td>
      <td data-label="Appointment">${escapeHtml(appt)}</td>
      <td data-label="Actions" class="col-actions">
        <div class="row-actions">
          <button class="btn btn-quiet btn-small" data-action="edit" data-id="${id}">Edit</button>
          <button class="btn btn-danger btn-small" data-action="delete" data-id="${id}">Delete</button>
        </div>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function formatDate(isoString) {
  const d = new Date(isoString);
  if (isNaN(d)) return "—";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ---------- API calls ----------

async function fetchAllPatients() {
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error(`Failed to load patients (${res.status})`);
    const patients = await res.json();
    renderPatients(patients);
  } catch (err) {
    showStatus(err.message, "error");
    renderPatients([]);
  }
}

async function searchPatients(name) {
  try {
    const res = await fetch(`${API_BASE}/search/${encodeURIComponent(name)}`);
    if (res.status === 404) {
      renderPatients([]);
      showStatus(`No patient found matching "${name}".`, "error");
      return;
    }
    if (!res.ok) throw new Error(`Search failed (${res.status})`);
    const patients = await res.json();
    renderPatients(patients);
  } catch (err) {
    showStatus(err.message, "error");
  }
}

async function createPatient(data) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Could not save patient (${res.status})`);
  }
  return res.json();
}

async function updatePatientRequest(id, data) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Could not update patient (${res.status})`);
  }
  return res.json();
}

async function deletePatientRequest(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Could not delete patient (${res.status})`);
  }
  return res.json();
}

// ---------- event wiring ----------

toggleFormBtn.addEventListener("click", () => {
  if (addPanel.classList.contains("hidden")) {
    openForm();
  } else {
    closeForm();
  }
});

cancelFormBtn.addEventListener("click", closeForm);

patientForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = {
    fs_name: document.getElementById("fsName").value.trim(),
    ls_name: document.getElementById("lsName").value.trim(),
    age: Number(document.getElementById("age").value),
    gender: document.getElementById("gender").value,
    phone: document.getElementById("phone").value.trim(),
    disease: document.getElementById("disease").value.trim(),
    appointment: document.getElementById("appointment").value || null,
  };

  submitBtn.disabled = true;
  try {
    if (editingId) {
      await updatePatientRequest(editingId, data);
      showStatus("Patient updated successfully.");
    } else {
      await createPatient(data);
      showStatus("Patient added successfully.");
    }
    closeForm();
    fetchAllPatients();
  } catch (err) {
    showStatus(err.message, "error");
  } finally {
    submitBtn.disabled = false;
  }
});

tableBody.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === "delete") {
    const confirmed = confirm("Delete this patient record? This can't be undone.");
    if (!confirmed) return;
    try {
      await deletePatientRequest(id);
      showStatus("Patient deleted.");
      fetchAllPatients();
    } catch (err) {
      showStatus(err.message, "error");
    }
    return;
  }

  if (action === "edit") {
    try {
      const res = await fetch(API_BASE);
      const patients = await res.json();
      const patient = patients.find((p) => (p._id || p.id) == id);
      if (patient) openForm(patient);
    } catch (err) {
      showStatus("Could not load patient for editing.", "error");
    }
  }
});

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = searchInput.value.trim();
  if (!value) {
    fetchAllPatients();
    return;
  }
  searchPatients(value);
});

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  fetchAllPatients();
});

// ---------- init ----------
fetchAllPatients();
