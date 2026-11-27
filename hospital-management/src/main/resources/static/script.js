// CarePoint frontend: Patients, Departments, Doctors, Appointments,
// Treatments, Medicines, Prescriptions and Billing.
const API = {
  patients: "/api/patients",
  departments: "/api/departments",
  doctors: "/api/doctors",
  appointments: "/api/appointments",
  treatments: "/api/treatments",
  medicines: "/api/medicines",
  prescriptions: "/api/prescriptions",
  billing: "/api/bills"
};

const modules = {
  departments: { title:"Departments", singular:"Department", endpoint:API.departments, id:"deptId",
    fields:[{name:"deptName",label:"Department Name",type:"text"},{name:"location",label:"Location",type:"text"}],
    columns:["deptId","deptName","location"] },
  doctors: { title:"Doctors", singular:"Doctor", endpoint:API.doctors, id:"doctorId",
    fields:[{name:"doctorName",label:"Doctor Name",type:"text"},{name:"specialization",label:"Specialization",type:"text"},{name:"salary",label:"Salary",type:"number"},{name:"department",label:"Department",type:"relation",module:"departments",relationId:"deptId"}],
    columns:["doctorId","doctorName","specialization","salary","department"] },
  appointments: { title:"Appointments", singular:"Appointment", endpoint:API.appointments, id:"appointmentId",
    fields:[{name:"patient",label:"Patient",type:"relation",module:"patients",relationId:"patientId"},{name:"doctor",label:"Doctor",type:"relation",module:"doctors",relationId:"doctorId"},{name:"appointmentDate",label:"Appointment Date",type:"datetime-local"},{name:"status",label:"Status",type:"select",options:["Scheduled","Completed","Cancelled"]}],
    columns:["appointmentId","patient","doctor","appointmentDate","status"] },
  treatments: { title:"Treatments", singular:"Treatment", endpoint:API.treatments, id:"treatmentId",
    fields:[{name:"patient",label:"Patient",type:"relation",module:"patients",relationId:"patientId"},{name:"doctor",label:"Doctor",type:"relation",module:"doctors",relationId:"doctorId"},{name:"diagnosis",label:"Diagnosis",type:"text"},{name:"treatmentDate",label:"Treatment Date",type:"date"}],
    columns:["treatmentId","patient","doctor","diagnosis","treatmentDate"] },
  medicines: { title:"Medicines", singular:"Medicine", endpoint:API.medicines, id:"medicineId",
    fields:[{name:"medicineName",label:"Medicine Name",type:"text"},{name:"price",label:"Price",type:"number"},{name:"stock",label:"Available Stock",type:"number"}],
    columns:["medicineId","medicineName","price","stock"] },
  prescriptions: { title:"Prescriptions", singular:"Prescription", endpoint:API.prescriptions, id:"prescriptionId",
    fields:[{name:"treatment",label:"Treatment",type:"relation",module:"treatments",relationId:"treatmentId"},{name:"medicine",label:"Medicine",type:"relation",module:"medicines",relationId:"medicineId"},{name:"quantity",label:"Quantity",type:"number"}],
    columns:["prescriptionId","treatment","medicine","quantity"] },
  billing: { title:"Billing", singular:"Bill", endpoint:API.billing, id:"billId",
    fields:[{name:"patient",label:"Patient",type:"relation",module:"patients",relationId:"patientId"},{name:"amount",label:"Amount",type:"number"},{name:"billDate",label:"Bill Date",type:"date"},{name:"paymentStatus",label:"Payment Status",type:"select",options:["Pending","Paid","Cancelled"]}],
    columns:["billId","patient","amount","billDate","paymentStatus"] }
};

const $ = id => document.getElementById(id);
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let currentPage = "dashboard";
let currentRecords = [];
let patientRecords = [];
let relationCache = {};
let toastTimer;

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {"Content-Type":"application/json", ...(options.headers || {})}
  });
  const bodyText = await response.text();
  if (!response.ok) {
    let message = bodyText || `Request failed (${response.status})`;
    try { const parsed = JSON.parse(bodyText); message = parsed.message || parsed.error || message; } catch {}
    throw new Error(message);
  }
  if (!bodyText || response.status === 204) return null;
  try { return JSON.parse(bodyText); } catch { return bodyText; }
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function showError(error) { console.error(error); showToast(error.message || "Something went wrong"); }

function relationText(value) {
  if (value == null) return "—";
  if (typeof value !== "object") return String(value);
  return value.patientName || value.doctorName || value.deptName || value.medicineName ||
    value.diagnosis || (value.treatmentId ? `Treatment #${value.treatmentId}` : null) ||
    (value.patientId ? `Patient #${value.patientId}` : null) ||
    (value.doctorId ? `Doctor #${value.doctorId}` : null) ||
    (value.deptId ? `Department #${value.deptId}` : null) ||
    (value.medicineId ? `Medicine #${value.medicineId}` : "—");
}
function displayValue(value) {
  if (value == null || value === "") return "—";
  if (typeof value === "object") return relationText(value);
  return String(value);
}
function titleCaseColumn(key) { return key.replace(/([A-Z])/g," $1").replace(/^./,s=>s.toUpperCase()); }

function navigate(page) {
  currentPage = page;
  document.querySelectorAll(".nav-link").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  document.querySelectorAll(".page-section").forEach(s => s.classList.remove("active"));
  if (page === "dashboard" || page === "patients") {
    $(`page-${page}`).classList.add("active");
    $("breadcrumbTitle").textContent = page === "dashboard" ? "Dashboard" : "Patients";
    if (page === "dashboard") loadDashboard();
    else loadPatients();
  } else if (modules[page]) {
    $("page-placeholder").classList.add("active");
    $("breadcrumbTitle").textContent = modules[page].title;
    renderModulePage(page);
  }
  $("sidebar").classList.remove("open");
}
document.querySelectorAll(".nav-link").forEach(button => button.addEventListener("click", () => navigate(button.dataset.page)));
document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => navigate(button.dataset.go)));
$("menuToggle").addEventListener("click", () => $("sidebar").classList.toggle("open"));

async function safeCount(endpoint) {
  try { const result = await apiRequest(endpoint); return Array.isArray(result) ? result.length : "—"; }
  catch (error) { console.warn(`Could not load ${endpoint}`, error); return "—"; }
}
async function loadDashboard() {
  const [patients, doctors, appointments, departments] = await Promise.all([
    apiRequest(API.patients).catch(()=>[]),
    apiRequest(API.doctors).catch(()=>[]),
    apiRequest(API.appointments).catch(()=>[]),
    apiRequest(API.departments).catch(()=>[])
  ]);
  $("totalPatients").textContent = Array.isArray(patients) ? patients.length : "—";
  $("totalDoctors").textContent = Array.isArray(doctors) ? doctors.length : "—";
  $("totalAppointments").textContent = Array.isArray(appointments) ? appointments.length : "—";
  $("totalDepartments").textContent = Array.isArray(departments) ? departments.length : "—";
  $("patientNavCount").textContent = Array.isArray(patients) ? patients.length : "—";
  $("recentPatients").innerHTML = Array.isArray(patients) && patients.length
    ? patients.slice(-5).reverse().map(p=>`<tr><td>${escapeHTML(p.patientName)}</td><td>${escapeHTML(p.age)}</td><td>${escapeHTML(p.gender)}</td><td>${escapeHTML(p.phone)}</td><td>${escapeHTML(p.address)}</td></tr>`).join("")
    : `<tr><td colspan="5" class="empty-cell">No patient records found</td></tr>`;
}

async function loadPatients() {
  $("patientsTable").innerHTML = `<tr><td colspan="6" class="empty-cell">Loading patient records…</td></tr>`;
  try {
    const data = await apiRequest(API.patients);
    patientRecords = Array.isArray(data) ? data : [];
    renderPatients();
  } catch (error) {
    $("patientsTable").innerHTML = `<tr><td colspan="6" class="empty-cell">Unable to load patients: ${escapeHTML(error.message)}</td></tr>`;
    showError(error);
  }
}
function renderPatients() {
  const query = $("patientSearch").value.trim().toLowerCase();
  const filtered = patientRecords.filter(p => JSON.stringify(p).toLowerCase().includes(query));
  $("patientsTable").innerHTML = filtered.length ? filtered.map(p=>`
    <tr><td>${escapeHTML(p.patientName)}</td><td>${escapeHTML(p.age)}</td><td>${escapeHTML(p.gender)}</td><td>${escapeHTML(p.phone)}</td><td>${escapeHTML(p.address)}</td>
    <td class="align-right"><div class="row-actions"><button class="small-action" data-patient-edit="${p.patientId}">Edit</button><button class="small-action delete" data-patient-delete="${p.patientId}">Delete</button></div></td></tr>`).join("")
    : `<tr><td colspan="6" class="empty-cell">${query ? "No matching patients found." : "No patient records found."}</td></tr>`;
  $("patientCount").textContent = patientRecords.length;
  $("patientNavCount").textContent = patientRecords.length;
  $("tableSummary").textContent = `Showing ${filtered.length} of ${patientRecords.length} patient records`;
}
$("patientSearch").addEventListener("input", renderPatients);
$("refreshPatients").addEventListener("click", loadPatients);
$("addPatientBtn").addEventListener("click", ()=>openPatientModal());
$("closeModal").addEventListener("click", closePatientModal);
$("cancelModal").addEventListener("click", closePatientModal);
$("patientModal").addEventListener("click",e=>{if(e.target === $("patientModal")) closePatientModal();});
function openPatientModal(patient=null) {
  $("patientForm").reset();
  $("patientId").value = patient?.patientId ?? "";
  $("patientName").value = patient?.patientName ?? "";
  $("patientAge").value = patient?.age ?? "";
  $("patientGender").value = patient?.gender ?? "";
  $("patientPhone").value = patient?.phone ?? "";
  $("patientAddress").value = patient?.address ?? "";
  $("modalTitle").textContent = patient ? "Edit patient" : "Add new patient";
  $("savePatient").textContent = patient ? "Update patient" : "Save patient";
  $("formError").textContent = "";
  $("patientModal").classList.add("show");
}
function closePatientModal() { $("patientModal").classList.remove("show"); }
$("patientForm").addEventListener("submit", async event=>{
  event.preventDefault();
  const id = $("patientId").value;
  const payload = {
    patientName:$("patientName").value.trim(), age:Number($("patientAge").value),
    gender:$("patientGender").value, phone:$("patientPhone").value.trim(),
    address:$("patientAddress").value.trim()
  };
  try {
    await apiRequest(id ? `${API.patients}/${id}` : API.patients,{method:id?"PUT":"POST",body:JSON.stringify(payload)});
    closePatientModal(); await loadPatients(); await loadDashboard();
    showToast(id ? "Patient updated successfully." : "Patient added successfully.");
  } catch(error) { $("formError").textContent = error.message; }
});
$("patientsTable").addEventListener("click", async event=>{
  const edit = event.target.closest("[data-patient-edit]");
  const del = event.target.closest("[data-patient-delete]");
  if(edit) {
    const patient = patientRecords.find(p=>String(p.patientId)===edit.dataset.patientEdit);
    if(patient) openPatientModal(patient);
  }
  if(del) await deleteRecord("patients",del.dataset.patientDelete);
});

function renderModulePage(page) {
  const config = modules[page];
  $("placeholderTitle").textContent = config.title;
  $("placeholderDescription").textContent = `Manage ${config.title.toLowerCase()} information and hospital records.`;
  $("moduleContent").innerHTML = `
    <div class="page-title-row module-actions"><div><p class="eyebrow">DATABASE RECORDS</p><h1>${config.title} directory</h1><p class="subheading">Create, view, update and delete ${config.title.toLowerCase()} records.</p></div><button class="primary-button" id="genericAddButton">＋ Add ${config.singular}</button></div>
    <div class="panel table-panel">
      <div class="panel-heading patient-toolbar"><div><h2>All ${config.title} <span class="count-pill" id="genericCount">0</span></h2><p>Records retrieved from your hospital database</p></div>
      <div class="toolbar-actions"><label class="search-box"><span>⌕</span><input id="genericSearch" type="search" placeholder="Search ${config.title.toLowerCase()}..."></label><button class="outline-button" id="genericRefresh">↻ Refresh</button></div></div>
      <div class="table-wrap"><table><thead id="genericHead"></thead><tbody id="genericBody"><tr><td class="empty-cell">Loading records…</td></tr></tbody></table></div>
      <div class="table-footer"><span id="genericSummary">Loading records</span><span class="api-note"><i></i> Connected to Spring Boot API</span></div>
    </div>`;
  $("genericAddButton").addEventListener("click",()=>openGenericModal(page));
  $("genericRefresh").addEventListener("click",()=>loadGenericRecords(page));
  $("genericSearch").addEventListener("input",e=>{
    const q=e.target.value.toLowerCase();
    renderGenericTable(page,currentRecords.filter(r=>JSON.stringify(r).toLowerCase().includes(q)));
  });
  loadGenericRecords(page);
}
async function loadGenericRecords(page) {
  try {
    const records = await apiRequest(modules[page].endpoint);
    currentRecords = Array.isArray(records) ? records : [];
    renderGenericTable(page,currentRecords);
  } catch(error) {
    $("genericBody").innerHTML = `<tr><td colspan="10" class="empty-cell">Could not load records: ${escapeHTML(error.message)}</td></tr>`;
    $("genericCount").textContent = "—";
    $("genericSummary").textContent = "API request failed";
    showError(error);
  }
}
function renderGenericTable(page,records) {
  const config = modules[page];
  $("genericCount").textContent = records.length;
  $("genericSummary").textContent = `Showing ${records.length} records`;
  $("genericHead").innerHTML = `<tr>${config.columns.map(c=>`<th>${escapeHTML(titleCaseColumn(c).toUpperCase())}</th>`).join("")}<th class="align-right">ACTIONS</th></tr>`;
  $("genericBody").innerHTML = records.length ? records.map(record=>`
    <tr>${config.columns.map(c=>`<td>${escapeHTML(displayValue(record[c]))}</td>`).join("")}
    <td class="align-right"><div class="row-actions"><button class="small-action" data-generic-edit="${record[config.id]}">Edit</button><button class="small-action delete" data-generic-delete="${record[config.id]}">Delete</button></div></td></tr>`).join("")
    : `<tr><td colspan="${config.columns.length+1}" class="empty-cell">No ${config.title.toLowerCase()} records found.</td></tr>`;
}
document.addEventListener("click",async event=>{
  const edit=event.target.closest("[data-generic-edit]");
  const del=event.target.closest("[data-generic-delete]");
  if(!edit&&!del) return;
  const page=currentPage, config=modules[page];
  if(!config) return;
  if(edit) {
    const record=currentRecords.find(r=>String(r[config.id])===edit.dataset.genericEdit);
    if(record) await openGenericModal(page,record);
  }
  if(del) await deleteRecord(page,del.dataset.genericDelete);
});

async function getRelationOptions(field, selectedId) {
  let list;
  if(field.module==="patients") list = patientRecords.length ? patientRecords : await apiRequest(API.patients);
  else if(!relationCache[field.module]) relationCache[field.module] = await apiRequest(modules[field.module].endpoint);
  if(field.module!=="patients") list=relationCache[field.module];
  const cfg=field.module==="patients" ? {id:"patientId",title:"Patients"} : modules[field.module];
  return (Array.isArray(list)?list:[]).map(item=>{
    const id=item[field.relationId];
    const label=item.patientName||item.doctorName||item.deptName||item.medicineName||item.diagnosis||`${cfg.title.slice(0,-1)} #${id}`;
    return `<option value="${escapeHTML(id)}" ${String(id)===String(selectedId??"")?"selected":""}>${escapeHTML(label)}</option>`;
  }).join("");
}
async function openGenericModal(page,record=null) {
  const config=modules[page];
  $("genericModalTitle").textContent=record?`Edit ${config.singular}`:`Add ${config.singular}`;
  $("genericSave").textContent=record?"Update":"Save";
  $("genericError").textContent="";
  let html="";
  try {
    for(const field of config.fields) {
      let input="";
      const value=record?.[field.name];
      if(field.type==="relation") {
        const selected=value && typeof value==="object" ? value[field.relationId] : "";
        const options=await getRelationOptions(field,selected);
        input=`<select name="${field.name}" required><option value="">Select ${escapeHTML(field.label)}</option>${options}</select>`;
      } else if(field.type==="select") {
        input=`<select name="${field.name}" required><option value="">Select ${escapeHTML(field.label)}</option>${field.options.map(o=>`<option value="${escapeHTML(o)}" ${value===o?"selected":""}>${escapeHTML(o)}</option>`).join("")}</select>`;
      } else {
        let v=value??"";
        if(field.type==="datetime-local" && v) v=String(v).slice(0,16);
        input=`<input name="${field.name}" type="${field.type}" value="${escapeHTML(v)}" ${field.type==="number"?'step="any" min="0"':""} required>`;
      }
      html+=`<label class="field ${config.fields.length>2?"":"full"}">${escapeHTML(field.label)}${input}</label>`;
    }
  } catch(error) { showError(error); return; }
  $("genericFields").innerHTML=html;
  $("genericModal").classList.add("show");
  $("genericForm").onsubmit=async event=>{
    event.preventDefault();
    const payload={};
    for(const field of config.fields) {
      const val=$("genericForm").elements[field.name].value;
      if(field.type==="relation") payload[field.name]={[field.relationId]:Number(val)};
      else if(field.type==="number") payload[field.name]=Number(val);
      else payload[field.name]=val;
    }
    const id=record?.[config.id];
    try {
      await apiRequest(id?`${config.endpoint}/${id}`:config.endpoint,{method:id?"PUT":"POST",body:JSON.stringify(payload)});
      closeGenericModal(); relationCache={};
      showToast(`${config.singular} ${id?"updated":"added"} successfully.`);
      await loadGenericRecords(page); await loadDashboard();
    } catch(error) { $("genericError").textContent=error.message; }
  };
}
function closeGenericModal() { $("genericModal").classList.remove("show"); }
$("genericClose").addEventListener("click",closeGenericModal);
$("genericCancel").addEventListener("click",closeGenericModal);
$("genericModal").addEventListener("click",e=>{if(e.target===$("genericModal")) closeGenericModal();});

async function deleteRecord(page,id) {
  const config=page==="patients" ? {title:"Patient",endpoint:API.patients} : modules[page];
  if(!confirm(`Are you sure you want to delete this ${config.title.toLowerCase()} record?`)) return;
  try {
    await apiRequest(`${config.endpoint}/${id}`,{method:"DELETE"});
    showToast(`${config.title} deleted successfully.`);
    if(page==="patients") await loadPatients(); else {relationCache={};await loadGenericRecords(page);}
    await loadDashboard();
  } catch(error) { showError(error); }
}

document.addEventListener("DOMContentLoaded",()=>{
  $("todayLabel").textContent=new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).toUpperCase();
  loadDashboard();
});
