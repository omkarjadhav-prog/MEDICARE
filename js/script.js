// ==========================================
// MEDICARE HOSPITAL MANAGEMENT SYSTEM
// COMPLETE UPDATED VERSION 2.0
// ==========================================

const pageTitle = document.getElementById("pageTitle");
const pageContent = document.getElementById("pageContent");
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");

let editingPatientId = null;
let editingAppointmentId = null;

const STORAGE_KEYS = [
    "patients",
    "appointments",
    "payments",
    "medicalHistory",
    "prescriptions"
];


// ==========================================
// STORAGE FUNCTIONS
// ==========================================

function getData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function safeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

function todayDate() {
    const date = new Date();

    return date.getFullYear() + "-" +
        String(date.getMonth() + 1).padStart(2, "0") + "-" +
        String(date.getDate()).padStart(2, "0");
}

function patientName(id) {
    const patient = getData("patients").find(function(p) {
        return String(p.id) === String(id);
    });

    return patient ? patient.name : "Unknown Patient";
}

function getPatient(id) {
    return getData("patients").find(function(p) {
        return String(p.id) === String(id);
    });
}

function updateDate() {
    const element = document.getElementById("currentDate");

    if (element) {
        element.textContent = new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }
}

function formatStatus(status) {
    const value = status || "Scheduled";

    if (value === "Completed") return "badge-green";
    if (value === "Cancelled") return "badge-orange";

    return "badge-blue";
}


// ==========================================
// BACKUP DOWNLOAD
// ==========================================

function downloadBackup() {

    const backupData = {
        application: "MediCare Hospital Management System",
        version: "2.0",
        backupDate: new Date().toISOString(),

        data: {
            patients: getData("patients"),
            appointments: getData("appointments"),
            payments: getData("payments"),
            medicalHistory: getData("medicalHistory"),
            prescriptions: getData("prescriptions")
        }
    };

    const blob = new Blob(
        [JSON.stringify(backupData, null, 4)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "MediCare_Backup_" + todayDate() + ".json";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    alert("Backup downloaded successfully!");
}


// ==========================================
// BACKUP RESTORE
// ==========================================

function restoreBackup(input) {

    const file = input.files[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
        alert("Please select a valid JSON backup file.");
        input.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {

        try {

            const backup = JSON.parse(event.target.result);

            if (!backup.data ||
                !STORAGE_KEYS.every(function(key) {
                    return Array.isArray(backup.data[key]);
                })) {

                alert("Invalid MediCare backup file.");
                input.value = "";
                return;
            }

            if (!confirm(
                "Restoring this backup will replace current records.\n\nContinue?"
            )) {
                input.value = "";
                return;
            }

            STORAGE_KEYS.forEach(function(key) {
                saveData(key, backup.data[key]);
            });

            alert("Backup restored successfully!");

            input.value = "";
            navigateTo("dashboard");

        } catch (error) {

            alert("Unable to restore backup.");
            input.value = "";

            console.error(error);
        }
    };

    reader.onerror = function() {
        alert("Unable to read backup file.");
        input.value = "";
    };

    reader.readAsText(file);
}


// ==========================================
// DASHBOARD
// ==========================================

function showDashboard() {

    pageTitle.textContent = "Dashboard";

    const patients = getData("patients");
    const appointments = getData("appointments");
    const payments = getData("payments");

    const today = todayDate();

    const todayAppointments = appointments.filter(function(a) {
        return a.date === today && a.status !== "Cancelled";
    }).length;

    const completedAppointments = appointments.filter(function(a) {
        return a.status === "Completed";
    }).length;

    const pendingPayments = payments.filter(function(p) {
        return p.status === "Pending";
    }).length;

    pageContent.innerHTML = `

        <div class="welcome-banner">
            <div>
                <h1>Welcome to MediCare 👋</h1>
                <p>Hospital Management System Dashboard</p>
            </div>

            <div class="welcome-icon">
                <i class="fa-solid fa-hospital-user"></i>
            </div>
        </div>

        <div class="stats-grid">

            <div class="stat-card">
                <div class="stat-info">
                    <p>Total Patients</p>
                    <h2>${patients.length}</h2>
                    <span>Registered patients</span>
                </div>
                <div class="stat-icon blue">
                    <i class="fa-solid fa-users"></i>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <p>Today's Appointments</p>
                    <h2>${todayAppointments}</h2>
                    <span>Scheduled today</span>
                </div>
                <div class="stat-icon green">
                    <i class="fa-solid fa-calendar-day"></i>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <p>Completed Appointments</p>
                    <h2>${completedAppointments}</h2>
                    <span>Successfully completed</span>
                </div>
                <div class="stat-icon orange">
                    <i class="fa-solid fa-calendar-check"></i>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <p>Pending Payments</p>
                    <h2>${pendingPayments}</h2>
                    <span>Payment records</span>
                </div>
                <div class="stat-icon purple">
                    <i class="fa-solid fa-wallet"></i>
                </div>
            </div>

        </div>

        <div class="section-heading">
            <div>
                <h2>Quick Actions</h2>
                <p>Frequently used services</p>
            </div>
        </div>

        <div class="quick-actions">

            <button class="action-card" data-page="patients">
                <div class="action-icon blue">
                    <i class="fa-solid fa-user-plus"></i>
                </div>
                <h3>Patient Management</h3>
                <p>Patient details and prescriptions</p>
            </button>

            <button class="action-card" data-page="appointments">
                <div class="action-icon green">
                    <i class="fa-solid fa-calendar-plus"></i>
                </div>
                <h3>Appointments</h3>
                <p>Book patient appointments</p>
            </button>

            <button class="action-card" data-page="payments">
                <div class="action-icon orange">
                    <i class="fa-solid fa-credit-card"></i>
                </div>
                <h3>Payments</h3>
                <p>Manage payment records</p>
            </button>

        </div>

        <div class="section-heading">
            <div>
                <h2>Recent Appointments</h2>
                <p>Latest appointment records</p>
            </div>

            <button class="btn btn-primary" data-page="appointments">
                View All
            </button>
        </div>

        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Patient ID</th>
                        <th>Patient Name</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Reason</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    ${appointments.length ? appointments.slice().reverse().slice(0, 5).map(function(a) {
                        return `
                            <tr>
                                <td>${safeHTML(a.patientId)}</td>
                                <td>${safeHTML(a.patientName || patientName(a.patientId))}</td>
                                <td>${safeHTML(a.date)}</td>
                                <td>${safeHTML(a.time)}</td>
                                <td>${safeHTML(a.reason)}</td>
                                <td>
                                    <span class="badge ${formatStatus(a.status)}">
                                        ${safeHTML(a.status || "Scheduled")}
                                    </span>
                                </td>
                            </tr>
                        `;
                    }).join("") : `
                        <tr>
                            <td colspan="6" class="empty-message">
                                No appointments available.
                            </td>
                        </tr>
                    `}
                </tbody>
            </table>
        </div>
    `;
}


// ==========================================
// PATIENT MANAGEMENT
// ==========================================

function showPatients() {

    pageTitle.textContent = "Patient Management";
    editingPatientId = null;

    const patients = getData("patients");

    const patientOptions = patients.map(function(p) {
        return `
            <option value="${safeHTML(p.id)}">
                ${safeHTML(p.name)} (${safeHTML(p.id)})
            </option>
        `;
    }).join("");

    pageContent.innerHTML = `

        <div class="section-heading">
            <div>
                <h2>Patient Management</h2>
                <p>Manage patient details, medical history and prescriptions.</p>
            </div>
        </div>

        <div class="content-card">

            <h3 class="card-title">
                <i class="fa-solid fa-user-plus"></i>
                Patient Information
            </h3>

            <form id="patientForm">

                <div class="form-grid">

                    <div class="form-group">
                        <label>Patient Name *</label>
                        <input id="patientName" required placeholder="Enter full name">
                    </div>

                    <div class="form-group">
                        <label>Age *</label>
                        <input id="patientAge" type="number" min="0" max="120" required>
                    </div>

                    <div class="form-group">
                        <label>Gender *</label>
                        <select id="patientGender" required>
                            <option value="">Select Gender</option>
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Mobile Number *</label>
                        <input id="patientPhone" type="tel" maxlength="10"
                            pattern="[0-9]{10}" required
                            placeholder="10 digit mobile number">
                    </div>

                    <div class="form-group">
                        <label>Email</label>
                        <input id="patientEmail" type="email" placeholder="Email address">
                    </div>

                    <div class="form-group">
                        <label>Blood Group</label>
                        <select id="patientBlood">
                            <option value="">Select Blood Group</option>
                            <option>A+</option>
                            <option>A-</option>
                            <option>B+</option>
                            <option>B-</option>
                            <option>AB+</option>
                            <option>AB-</option>
                            <option>O+</option>
                            <option>O-</option>
                        </select>
                    </div>

                </div>

                <div class="form-group">
                    <label>Address *</label>
                    <textarea id="patientAddress" required placeholder="Patient address"></textarea>
                </div>

                <button type="submit" class="btn btn-primary" id="patientSubmitBtn">
                    <i class="fa-solid fa-plus"></i> Register Patient
                </button>

                <button type="button" class="btn btn-light" id="cancelPatientEdit"
                    style="display:none;">
                    Cancel
                </button>

            </form>
        </div>

        <div class="content-card">

            <h3 class="card-title">
                <i class="fa-solid fa-notes-medical"></i>
                Medical Visit & Prescription
            </h3>

            <form id="medicalForm">

                <div class="form-group">
                    <label>Select Patient *</label>
                    <select id="medicalPatient" required>
                        <option value="">Select Registered Patient</option>
                        ${patientOptions}
                    </select>
                </div>

                <div class="form-grid">

                    <div class="form-group">
                        <label>Visit Date *</label>
                        <input type="date" id="medicalDate" value="${todayDate()}" required>
                    </div>

                    <div class="form-group">
                        <label>Diagnosis / Health Problem *</label>
                        <input id="medicalCondition" required placeholder="Enter diagnosis">
                    </div>

                </div>

                <div class="form-group">
                    <label>Symptoms / Medical Notes</label>
                    <textarea id="medicalNotes" placeholder="Describe symptoms and observations"></textarea>
                </div>

                <hr style="border:0;border-top:1px solid #edf0f5;margin:22px 0;">

                <h3 class="card-title">Prescription Details</h3>

                <div class="form-grid">

                    <div class="form-group">
                        <label>Medicine Name *</label>
                        <input id="medicineName" required placeholder="Medicine name">
                    </div>

                    <div class="form-group">
                        <label>Dosage *</label>
                        <input id="medicineDosage" required placeholder="Example: As prescribed">
                    </div>

                    <div class="form-group">
                        <label>Duration *</label>
                        <input id="medicineDuration" required placeholder="Example: 5 days">
                    </div>

                    <div class="form-group">
                        <label>Instructions</label>
                        <input id="medicineInstructions" placeholder="Example: After food">
                    </div>

                </div>

                <button type="submit" class="btn btn-primary">
                    <i class="fa-solid fa-floppy-disk"></i>
                    Save Medical Record & Prescription
                </button>

            </form>
        </div>

        <div class="section-heading">
            <div>
                <h2>Registered Patients</h2>
                <p>Search and view complete patient profiles</p>
            </div>
        </div>

        <input class="search-box" id="patientSearch"
            placeholder="Search by patient name, ID or mobile number">

        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Patient ID</th>
                        <th>Name</th>
                        <th>Age</th>
                        <th>Gender</th>
                        <th>Mobile</th>
                        <th>Blood Group</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="patientsTable"></tbody>
            </table>
        </div>

        <div class="section-heading">
            <div>
                <h2>Medical Records & Prescriptions</h2>
                <p>Patient diagnosis and prescription history</p>
            </div>
        </div>

        <div id="medicalRecords"></div>
    `;

    renderPatients();
    renderMedicalRecords();
    setupPatientEvents();
}


// ==========================================
// RENDER PATIENTS
// ==========================================

function renderPatients(searchText) {

    const table = document.getElementById("patientsTable");
    if (!table) return;

    const search = String(searchText || "").toLowerCase();

    const patients = getData("patients").filter(function(p) {
        return (
            String(p.id || "").toLowerCase().includes(search) ||
            String(p.name || "").toLowerCase().includes(search) ||
            String(p.phone || "").includes(search)
        );
    });

    if (!patients.length) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">No patients found.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = patients.map(function(p) {
        return `
            <tr>
                <td>${safeHTML(p.id)}</td>
                <td>${safeHTML(p.name)}</td>
                <td>${safeHTML(p.age)}</td>
                <td>${safeHTML(p.gender)}</td>
                <td>${safeHTML(p.phone)}</td>
                <td>${safeHTML(p.blood || "N/A")}</td>

                <td>
                    <button class="btn btn-primary" data-view-patient="${safeHTML(p.id)}"
                        title="View Profile">
                        <i class="fa-solid fa-eye"></i>
                    </button>

                    <button class="btn btn-edit" data-edit-patient="${safeHTML(p.id)}"
                        title="Edit Patient">
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button class="btn btn-danger" data-delete-patient="${safeHTML(p.id)}"
                        title="Delete Patient">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}


// ==========================================
// PATIENT EVENTS
// ==========================================

function setupPatientEvents() {

    document.getElementById("patientForm").addEventListener("submit", function(event) {

        event.preventDefault();

        const patients = getData("patients");

        const name = document.getElementById("patientName").value.trim();
        const age = document.getElementById("patientAge").value;
        const gender = document.getElementById("patientGender").value;
        const phone = document.getElementById("patientPhone").value.trim();
        const email = document.getElementById("patientEmail").value.trim();
        const blood = document.getElementById("patientBlood").value;
        const address = document.getElementById("patientAddress").value.trim();

        if (!/^[0-9]{10}$/.test(phone)) {
            alert("Please enter a valid 10 digit mobile number.");
            return;
        }

        const duplicate = patients.some(function(p) {
            return p.phone === phone &&
                String(p.id) !== String(editingPatientId);
        });

        if (duplicate) {
            alert("This mobile number is already registered.");
            return;
        }

        if (editingPatientId) {

            const index = patients.findIndex(function(p) {
                return String(p.id) === String(editingPatientId);
            });

            if (index !== -1) {
                patients[index] = {
                    ...patients[index],
                    name,
                    age,
                    gender,
                    phone,
                    email,
                    blood,
                    address
                };
            }

            alert("Patient updated successfully!");

        } else {

            patients.push({
                id: "PAT" + Date.now(),
                name,
                age,
                gender,
                phone,
                email,
                blood,
                address,
                createdAt: new Date().toISOString()
            });

            alert("Patient registered successfully!");
        }

        saveData("patients", patients);
        showPatients();
    });


    document.getElementById("medicalForm").addEventListener("submit", function(event) {

        event.preventDefault();

        const patientId = document.getElementById("medicalPatient").value;

        if (!getPatient(patientId)) {
            alert("Please select a valid patient.");
            return;
        }

        const history = getData("medicalHistory");
        const prescriptions = getData("prescriptions");

        const historyId = "VISIT" + Date.now();

        history.push({
            id: historyId,
            patientId,
            date: document.getElementById("medicalDate").value,
            condition: document.getElementById("medicalCondition").value.trim(),
            notes: document.getElementById("medicalNotes").value.trim()
        });

        prescriptions.push({
            id: "RX" + Date.now(),
            patientId,
            historyId,
            date: document.getElementById("medicalDate").value,
            medicine: document.getElementById("medicineName").value.trim(),
            dosage: document.getElementById("medicineDosage").value.trim(),
            duration: document.getElementById("medicineDuration").value.trim(),
            instructions: document.getElementById("medicineInstructions").value.trim()
        });

        saveData("medicalHistory", history);
        saveData("prescriptions", prescriptions);

        alert("Medical record and prescription saved successfully!");

        showPatients();
    });


    document.getElementById("patientSearch").addEventListener("input", function() {
        renderPatients(this.value);
    });


    document.getElementById("patientsTable").addEventListener("click", function(event) {

        const view = event.target.closest("[data-view-patient]");
        const edit = event.target.closest("[data-edit-patient]");
        const del = event.target.closest("[data-delete-patient]");

        if (view) {
            showPatientProfile(view.dataset.viewPatient);
        }

        if (edit) {
            editPatient(edit.dataset.editPatient);
        }

        if (del) {
            deletePatient(del.dataset.deletePatient);
        }
    });


    document.getElementById("cancelPatientEdit").addEventListener("click", function() {
        showPatients();
    });
}


// ==========================================
// EDIT PATIENT
// ==========================================

function editPatient(id) {

    const patient = getPatient(id);
    if (!patient) return;

    editingPatientId = id;

    document.getElementById("patientName").value = patient.name || "";
    document.getElementById("patientAge").value = patient.age || "";
    document.getElementById("patientGender").value = patient.gender || "";
    document.getElementById("patientPhone").value = patient.phone || "";
    document.getElementById("patientEmail").value = patient.email || "";
    document.getElementById("patientBlood").value = patient.blood || "";
    document.getElementById("patientAddress").value = patient.address || "";

    document.getElementById("patientSubmitBtn").innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Update Patient';

    document.getElementById("cancelPatientEdit").style.display = "inline-block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ==========================================
// DELETE PATIENT
// ==========================================

function deletePatient(id) {

    if (!confirm(
        "Are you sure you want to delete this patient?\n\nRelated medical records and payments will also be deleted."
    )) return;

    saveData("patients", getData("patients").filter(function(p) {
        return String(p.id) !== String(id);
    }));

    saveData("appointments", getData("appointments").filter(function(a) {
        return String(a.patientId) !== String(id);
    }));

    saveData("payments", getData("payments").filter(function(p) {
        return String(p.patientId) !== String(id);
    }));

    saveData("medicalHistory", getData("medicalHistory").filter(function(h) {
        return String(h.patientId) !== String(id);
    }));

    saveData("prescriptions", getData("prescriptions").filter(function(rx) {
        return String(rx.patientId) !== String(id);
    }));

    alert("Patient and related records deleted.");

    showPatients();
}


// ==========================================
// PATIENT PROFILE
// ==========================================

function showPatientProfile(id) {

    const patient = getPatient(id);

    if (!patient) {
        alert("Patient not found.");
        return;
    }

    pageTitle.textContent = "Patient Profile";

    const history = getData("medicalHistory").filter(function(h) {
        return String(h.patientId) === String(id);
    });

    const prescriptions = getData("prescriptions").filter(function(rx) {
        return String(rx.patientId) === String(id);
    });

    const appointments = getData("appointments").filter(function(a) {
        return String(a.patientId) === String(id);
    });

    const payments = getData("payments").filter(function(p) {
        return String(p.patientId) === String(id);
    });

    pageContent.innerHTML = `

        <button class="btn btn-light" id="backToPatients">
            <i class="fa-solid fa-arrow-left"></i> Back to Patients
        </button>

        <div class="content-card" style="margin-top:20px;">

            <div class="section-heading">
                <div>
                    <h2>${safeHTML(patient.name)}</h2>
                    <p>Patient ID: ${safeHTML(patient.id)}</p>
                </div>

                <span class="badge badge-blue">Patient Profile</span>
            </div>

            <div class="patient-details">

                <div class="detail-box">
                    <span>Age</span>
                    <strong>${safeHTML(patient.age)}</strong>
                </div>

                <div class="detail-box">
                    <span>Gender</span>
                    <strong>${safeHTML(patient.gender)}</strong>
                </div>

                <div class="detail-box">
                    <span>Mobile</span>
                    <strong>${safeHTML(patient.phone)}</strong>
                </div>

                <div class="detail-box">
                    <span>Email</span>
                    <strong>${safeHTML(patient.email || "N/A")}</strong>
                </div>

                <div class="detail-box">
                    <span>Blood Group</span>
                    <strong>${safeHTML(patient.blood || "N/A")}</strong>
                </div>

                <div class="detail-box">
                    <span>Address</span>
                    <strong>${safeHTML(patient.address || "N/A")}</strong>
                </div>

            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px;">

                <button class="btn btn-edit" id="profileEditPatient">
                    <i class="fa-solid fa-pen"></i> Edit Patient
                </button>

                <button class="btn btn-primary" id="profilePrintPatient">
                    <i class="fa-solid fa-print"></i> Print Full Report
                </button>

            </div>

        </div>

        <div class="stats-grid">

            <div class="stat-card">
                <div class="stat-info">
                    <p>Medical Visits</p>
                    <h2>${history.length}</h2>
                </div>
                <div class="stat-icon blue">
                    <i class="fa-solid fa-notes-medical"></i>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <p>Prescriptions</p>
                    <h2>${prescriptions.length}</h2>
                </div>
                <div class="stat-icon green">
                    <i class="fa-solid fa-prescription"></i>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <p>Appointments</p>
                    <h2>${appointments.length}</h2>
                </div>
                <div class="stat-icon orange">
                    <i class="fa-solid fa-calendar-check"></i>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-info">
                    <p>Payments</p>
                    <h2>${payments.length}</h2>
                </div>
                <div class="stat-icon purple">
                    <i class="fa-solid fa-credit-card"></i>
                </div>
            </div>

        </div>

        <div class="content-card">

            <h3 class="card-title">Medical History</h3>

            ${history.length ? history.slice().reverse().map(function(h) {
                return `
                    <div class="detail-box" style="margin-bottom:12px;">
                        <span>${safeHTML(h.date)}</span>
                        <strong>${safeHTML(h.condition)}</strong>
                        <p>${safeHTML(h.notes || "No additional notes.")}</p>
                    </div>
                `;
            }).join("") : "<p>No medical history available.</p>"}

        </div>

        <div class="content-card">

            <h3 class="card-title">Prescriptions</h3>

            ${prescriptions.length ? prescriptions.slice().reverse().map(function(rx) {
                return `
                    <div class="detail-box" style="margin-bottom:12px;">
                        <span>${safeHTML(rx.date)}</span>
                        <strong>${safeHTML(rx.medicine)}</strong>
                        <p>Dosage: ${safeHTML(rx.dosage)}</p>
                        <p>Duration: ${safeHTML(rx.duration)}</p>
                        <p>Instructions: ${safeHTML(rx.instructions || "N/A")}</p>
                    </div>
                `;
            }).join("") : "<p>No prescriptions available.</p>"}

        </div>

        <div class="content-card">

            <h3 class="card-title">Appointment History</h3>

            ${appointments.length ? appointments.slice().reverse().map(function(a) {
                return `
                    <div class="detail-box" style="margin-bottom:12px;">
                        <span>${safeHTML(a.date)} | ${safeHTML(a.time)}</span>
                        <strong>${safeHTML(a.reason)}</strong>
                        <p>Status: ${safeHTML(a.status || "Scheduled")}</p>
                    </div>
                `;
            }).join("") : "<p>No appointments available.</p>"}

        </div>

        <div class="content-card">

            <h3 class="card-title">Payment History</h3>

            ${payments.length ? payments.slice().reverse().map(function(p) {
                return `
                    <div class="detail-box" style="margin-bottom:12px;">
                        <span>${safeHTML(p.date)}</span>
                        <strong>₹${safeHTML(p.amount)}</strong>
                        <p>Receipt: ${safeHTML(p.receiptNumber || p.id)}</p>
                        <p>Method: ${safeHTML(p.method)}</p>
                        <p>Status: ${safeHTML(p.status)}</p>
                    </div>
                `;
            }).join("") : "<p>No payment records available.</p>"}

        </div>
    `;

    document.getElementById("backToPatients").addEventListener("click", showPatients);

    document.getElementById("profileEditPatient").addEventListener("click", function() {
        showPatients();
        setTimeout(function() {
            editPatient(id);
        }, 0);
    });

    document.getElementById("profilePrintPatient").addEventListener("click", function() {
        generateFullPatientReport(id);
    });
}


// ==========================================
// MEDICAL RECORDS DISPLAY
// ==========================================

function renderMedicalRecords() {

    const container = document.getElementById("medicalRecords");
    if (!container) return;

    const history = getData("medicalHistory");
    const prescriptions = getData("prescriptions");

    if (!history.length) {
        container.innerHTML = `
            <div class="content-card empty-message">
                No medical records available.
            </div>
        `;
        return;
    }

    container.innerHTML = history.slice().reverse().map(function(h) {

        const prescription = prescriptions.find(function(rx) {
            return String(rx.historyId) === String(h.id);
        });

        return `
            <div class="content-card">

                <div class="section-heading">
                    <div>
                        <h3>${safeHTML(patientName(h.patientId))}</h3>
                        <p>${safeHTML(h.date)} | ${safeHTML(h.patientId)}</p>
                    </div>
                    <span class="badge badge-blue">Medical Visit</span>
                </div>

                <div class="patient-details">

                    <div class="detail-box">
                        <span>Diagnosis</span>
                        <strong>${safeHTML(h.condition)}</strong>
                    </div>

                    <div class="detail-box">
                        <span>Medicine</span>
                        <strong>${safeHTML(prescription ? prescription.medicine : "N/A")}</strong>
                    </div>

                    <div class="detail-box">
                        <span>Dosage</span>
                        <strong>${safeHTML(prescription ? prescription.dosage : "N/A")}</strong>
                    </div>

                </div>

                <p style="font-size:12px;color:#65728a;">
                    <strong>Medical Notes:</strong>
                    ${safeHTML(h.notes || "N/A")}
                </p>

                ${prescription ? `
                    <p style="font-size:12px;color:#65728a;">
                        <strong>Duration:</strong> ${safeHTML(prescription.duration)}
                        &nbsp; | &nbsp;
                        <strong>Instructions:</strong> ${safeHTML(prescription.instructions || "N/A")}
                    </p>
                ` : ""}

            </div>
        `;
    }).join("");
}


// ==========================================
// APPOINTMENTS
// ==========================================

function showAppointments() {

    pageTitle.textContent = "Appointments";
    editingAppointmentId = null;

    const patients = getData("patients");

    const options = patients.map(function(p) {
        return `
            <option value="${safeHTML(p.id)}">
                ${safeHTML(p.name)} (${safeHTML(p.id)})
            </option>
        `;
    }).join("");

    pageContent.innerHTML = `

        <div class="section-heading">
            <div>
                <h2>Appointment Management</h2>
                <p>Book and manage patient appointments.</p>
            </div>
        </div>

        <div class="content-card">

            <h3 class="card-title">
                <i class="fa-solid fa-calendar-plus"></i>
                Book New Appointment
            </h3>

            <form id="appointmentForm">

                <div class="form-grid">

                    <div class="form-group">
                        <label>Select Patient *</label>
                        <select id="appointmentPatient" required>
                            <option value="">Select Patient</option>
                            ${options}
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Appointment Date *</label>
                        <input type="date" id="appointmentDate"
                            value="${todayDate()}" required>
                    </div>

                    <div class="form-group">
                        <label>Appointment Time *</label>
                        <input type="time" id="appointmentTime" required>
                    </div>

                    <div class="form-group">
                        <label>Reason for Visit *</label>
                        <input id="appointmentReason" required placeholder="Reason">
                    </div>

                </div>

                <button type="submit" class="btn btn-primary"
                    ${patients.length === 0 ? "disabled" : ""}>
                    <i class="fa-solid fa-calendar-plus"></i>
                    Book Appointment
                </button>

            </form>
        </div>

        <div class="section-heading">
            <div>
                <h2>All Appointments</h2>
                <p>Manage appointment status and records</p>
            </div>
        </div>

        <input class="search-box" id="appointmentSearch"
            placeholder="Search appointments">

        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Patient ID</th>
                        <th>Patient Name</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Reason</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="appointmentsTable"></tbody>
            </table>
        </div>
    `;

    renderAppointments();

    document.getElementById("appointmentForm").addEventListener("submit", function(event) {

        event.preventDefault();

        const id = document.getElementById("appointmentPatient").value;
        const patient = getPatient(id);

        if (!patient) {
            alert("Please select a valid patient.");
            return;
        }

        const appointments = getData("appointments");

        appointments.push({
            id: "APT" + Date.now(),
            patientId: String(patient.id),
            patientName: patient.name,
            patientPhone: patient.phone,
            date: document.getElementById("appointmentDate").value,
            time: document.getElementById("appointmentTime").value,
            reason: document.getElementById("appointmentReason").value.trim(),
            status: "Scheduled"
        });

        saveData("appointments", appointments);

        alert("Appointment booked successfully!");

        showAppointments();
    });

    document.getElementById("appointmentSearch").addEventListener("input", function() {
        renderAppointments(this.value);
    });

    document.getElementById("appointmentsTable").addEventListener("change", function(event) {

        const statusSelect = event.target.closest("[data-appointment-status]");

        if (statusSelect) {
            updateAppointmentStatus(
                statusSelect.dataset.appointmentStatus,
                statusSelect.value
            );
        }
    });

    document.getElementById("appointmentsTable").addEventListener("click", function(event) {

        const del = event.target.closest("[data-delete-appointment]");

        if (del) {
            deleteAppointment(del.dataset.deleteAppointment);
        }
    });
}


// ==========================================
// RENDER APPOINTMENTS
// ==========================================

function renderAppointments(searchText) {

    const table = document.getElementById("appointmentsTable");
    if (!table) return;

    const search = String(searchText || "").toLowerCase();

    const appointments = getData("appointments").filter(function(a) {
        return (
            String(a.patientName || patientName(a.patientId)).toLowerCase().includes(search) ||
            String(a.patientId || "").toLowerCase().includes(search) ||
            String(a.reason || "").toLowerCase().includes(search) ||
            String(a.patientPhone || "").includes(search)
        );
    });

    if (!appointments.length) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No appointments found.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = appointments.slice().reverse().map(function(a) {

        const status = a.status || "Scheduled";

        return `
            <tr>

                <td>${safeHTML(a.patientId)}</td>

                <td>${safeHTML(a.patientName || patientName(a.patientId))}</td>

                <td>${safeHTML(a.date)}</td>

                <td>${safeHTML(a.time)}</td>

                <td>${safeHTML(a.reason)}</td>

                <td>
                    <select class="form-control"
                        data-appointment-status="${safeHTML(a.id)}">

                        <option value="Scheduled" ${status === "Scheduled" ? "selected" : ""}>
                            Scheduled
                        </option>

                        <option value="Completed" ${status === "Completed" ? "selected" : ""}>
                            Completed
                        </option>

                        <option value="Cancelled" ${status === "Cancelled" ? "selected" : ""}>
                            Cancelled
                        </option>

                    </select>
                </td>

                <td>
                    <button class="btn btn-danger"
                        data-delete-appointment="${safeHTML(a.id)}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>

            </tr>
        `;
    }).join("");
}


// ==========================================
// UPDATE APPOINTMENT STATUS
// ==========================================

function updateAppointmentStatus(id, newStatus) {

    const appointments = getData("appointments");

    const index = appointments.findIndex(function(a) {
        return String(a.id) === String(id);
    });

    if (index === -1) return;

    appointments[index].status = newStatus;

    saveData("appointments", appointments);

    alert("Appointment status updated!");
}


// ==========================================
// DELETE APPOINTMENT
// ==========================================

function deleteAppointment(id) {

    if (!confirm("Delete this appointment?")) return;

    saveData("appointments", getData("appointments").filter(function(a) {
        return String(a.id) !== String(id);
    }));

    showAppointments();
}


// ==========================================
// PAYMENTS
// ==========================================

function showPayments() {

    pageTitle.textContent = "Payment Management";

    const patients = getData("patients");

    const options = patients.map(function(p) {
        return `
            <option value="${safeHTML(p.id)}">
                ${safeHTML(p.name)} (${safeHTML(p.id)})
            </option>
        `;
    }).join("");

    pageContent.innerHTML = `

        <div class="section-heading">
            <div>
                <h2>Payment Management</h2>
                <p>Record and manage patient payments.</p>
            </div>
        </div>

        <div class="content-card">

            <h3 class="card-title">
                <i class="fa-solid fa-credit-card"></i>
                Add Payment
            </h3>

            <form id="paymentForm">

                <div class="form-grid">

                    <div class="form-group">
                        <label>Select Patient *</label>
                        <select id="paymentPatient" required>
                            <option value="">Select Patient</option>
                            ${options}
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Amount (₹) *</label>
                        <input type="number" id="paymentAmount"
                            min="1" required placeholder="Enter amount">
                    </div>

                    <div class="form-group">
                        <label>Payment Method *</label>
                        <select id="paymentMethod" required>
                            <option value="">Select Method</option>
                            <option>Cash</option>
                            <option>UPI</option>
                            <option>Card</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Payment Status *</label>
                        <select id="paymentStatus" required>
                            <option value="Paid">Paid</option>
                            <option value="Pending">Pending</option>
                        </select>
                    </div>

                </div>

                <button type="submit" class="btn btn-primary"
                    ${patients.length === 0 ? "disabled" : ""}>
                    <i class="fa-solid fa-floppy-disk"></i>
                    Save Payment
                </button>

            </form>
        </div>

        <div class="section-heading">
            <div>
                <h2>Payment Records</h2>
                <p>All patient payment records</p>
            </div>
        </div>

        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th>Receipt No.</th>
                        <th>Patient</th>
                        <th>Amount</th>
                        <th>Method</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Report</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody id="paymentsTable"></tbody>
            </table>
        </div>
    `;

    renderPayments();

    document.getElementById("paymentForm").addEventListener("submit", function(event) {

        event.preventDefault();

        const id = document.getElementById("paymentPatient").value;
        const patient = getPatient(id);

        if (!patient) {
            alert("Please select a valid patient.");
            return;
        }

        const payment = {
            id: "PAY" + Date.now(),
            patientId: patient.id,
            amount: document.getElementById("paymentAmount").value,
            method: document.getElementById("paymentMethod").value,
            status: document.getElementById("paymentStatus").value,
            date: todayDate(),
            receiptNumber: "REC" + Date.now()
        };

        const payments = getData("payments");
        payments.push(payment);

        saveData("payments", payments);

        alert("Payment saved successfully!");

        showPayments();
    });

    document.getElementById("paymentsTable").addEventListener("click", function(event) {

        const report = event.target.closest("[data-report]");
        const del = event.target.closest("[data-delete-payment]");

        if (report) {
            generatePatientReport(report.dataset.report);
        }

        if (del) {
            deletePayment(del.dataset.deletePayment);
        }
    });
}


// ==========================================
// RENDER PAYMENTS
// ==========================================

function renderPayments() {

    const table = document.getElementById("paymentsTable");
    if (!table) return;

    const payments = getData("payments");

    if (!payments.length) {
        table.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    No payment records available.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = payments.slice().reverse().map(function(p) {
        return `
            <tr>

                <td>${safeHTML(p.receiptNumber || p.id)}</td>

                <td>${safeHTML(patientName(p.patientId))}</td>

                <td>₹${safeHTML(p.amount)}</td>

                <td>${safeHTML(p.method)}</td>

                <td>${safeHTML(p.date)}</td>

                <td>
                    <span class="badge ${p.status === "Paid" ? "badge-green" : "badge-orange"}">
                        ${safeHTML(p.status)}
                    </span>
                </td>

                <td>
                    <button class="btn btn-primary" data-report="${safeHTML(p.id)}">
                        <i class="fa-solid fa-print"></i> Print
                    </button>
                </td>

                <td>
                    <button class="btn btn-danger" data-delete-payment="${safeHTML(p.id)}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>

            </tr>
        `;
    }).join("");
}


// ==========================================
// DELETE PAYMENT
// ==========================================

function deletePayment(id) {

    if (!confirm("Delete this payment record?")) return;

    saveData("payments", getData("payments").filter(function(p) {
        return String(p.id) !== String(id);
    }));

    showPayments();
}


// ==========================================
// FULL PATIENT REPORT
// ==========================================

function generateFullPatientReport(patientId, selectedPayment) {

    const patient = getPatient(patientId);

    if (!patient) {
        alert("Patient not found.");
        return;
    }

    const history = getData("medicalHistory").filter(function(h) {
        return String(h.patientId) === String(patientId);
    });

    const prescriptions = getData("prescriptions").filter(function(rx) {
        return String(rx.patientId) === String(patientId);
    });

    const appointments = getData("appointments").filter(function(a) {
        return String(a.patientId) === String(patientId);
    });

    const payments = selectedPayment ? [selectedPayment] :
        getData("payments").filter(function(p) {
            return String(p.patientId) === String(patientId);
        });

    const reportWindow = window.open("", "_blank");

    if (!reportWindow) {
        alert("Please allow pop-ups to print the report.");
        return;
    }

    const historyHTML = history.map(function(h) {
        return `
            <tr>
                <td>${safeHTML(h.date)}</td>
                <td>${safeHTML(h.condition)}</td>
                <td>${safeHTML(h.notes || "N/A")}</td>
            </tr>
        `;
    }).join("");

    const prescriptionHTML = prescriptions.map(function(rx) {
        return `
            <tr>
                <td>${safeHTML(rx.date)}</td>
                <td>${safeHTML(rx.medicine)}</td>
                <td>${safeHTML(rx.dosage)}</td>
                <td>${safeHTML(rx.duration)}</td>
                <td>${safeHTML(rx.instructions || "N/A")}</td>
            </tr>
        `;
    }).join("");

    const appointmentHTML = appointments.map(function(a) {
        return `
            <tr>
                <td>${safeHTML(a.date)}</td>
                <td>${safeHTML(a.time)}</td>
                <td>${safeHTML(a.reason)}</td>
                <td>${safeHTML(a.status || "Scheduled")}</td>
            </tr>
        `;
    }).join("");

    const paymentHTML = payments.map(function(p) {
        return `
            <tr>
                <td>${safeHTML(p.receiptNumber || p.id)}</td>
                <td>${safeHTML(p.date)}</td>
                <td>${safeHTML(p.method)}</td>
                <td>${safeHTML(p.status)}</td>
                <td>₹${safeHTML(p.amount)}</td>
            </tr>
        `;
    }).join("");

    reportWindow.document.write(`

        <!DOCTYPE html>
        <html>
        <head>
            <title>MediCare Patient Report</title>
            <meta charset="UTF-8">

            <style>
                * { box-sizing: border-box; }

                body {
                    font-family: Arial, sans-serif;
                    padding: 30px;
                    color: #222;
                }

                h1 {
                    color: #176b8b;
                    text-align: center;
                    margin-bottom: 5px;
                }

                .subtitle {
                    text-align: center;
                    color: #666;
                    margin-bottom: 25px;
                }

                h2 {
                    color: #176b8b;
                    font-size: 17px;
                    border-bottom: 1px solid #ddd;
                    padding-bottom: 7px;
                    margin-top: 25px;
                }

                .grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 12px;
                }

                .item {
                    padding: 8px;
                    background: #f5f7fa;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 10px;
                }

                th, td {
                    border: 1px solid #ddd;
                    padding: 9px;
                    text-align: left;
                    font-size: 12px;
                }

                th { background: #edf4f8; }

                .print-button {
                    background: #176b8b;
                    color: white;
                    border: none;
                    padding: 12px 25px;
                    border-radius: 5px;
                    cursor: pointer;
                    margin-top: 25px;
                }

                @media print {
                    .no-print { display: none; }
                    body { padding: 10px; }
                }
            </style>
        </head>

        <body>

            <h1>MediCare Hospital</h1>
            <p class="subtitle">Patient Medical Report</p>

            <h2>Patient Information</h2>

            <div class="grid">

                <div class="item"><b>Patient ID:</b> ${safeHTML(patient.id)}</div>
                <div class="item"><b>Name:</b> ${safeHTML(patient.name)}</div>
                <div class="item"><b>Age:</b> ${safeHTML(patient.age)}</div>
                <div class="item"><b>Gender:</b> ${safeHTML(patient.gender)}</div>
                <div class="item"><b>Mobile:</b> ${safeHTML(patient.phone)}</div>
                <div class="item"><b>Blood Group:</b> ${safeHTML(patient.blood || "N/A")}</div>
                <div class="item"><b>Email:</b> ${safeHTML(patient.email || "N/A")}</div>
                <div class="item"><b>Address:</b> ${safeHTML(patient.address || "N/A")}</div>

            </div>

            <h2>Medical History</h2>

            <table>
                <tr><th>Date</th><th>Diagnosis</th><th>Medical Notes</th></tr>
                ${historyHTML || '<tr><td colspan="3">No medical history.</td></tr>'}
            </table>

            <h2>Prescriptions</h2>

            <table>
                <tr>
                    <th>Date</th><th>Medicine</th><th>Dosage</th>
                    <th>Duration</th><th>Instructions</th>
                </tr>
                ${prescriptionHTML || '<tr><td colspan="5">No prescriptions.</td></tr>'}
            </table>

            <h2>Appointment History</h2>

            <table>
                <tr><th>Date</th><th>Time</th><th>Reason</th><th>Status</th></tr>
                ${appointmentHTML || '<tr><td colspan="4">No appointments.</td></tr>'}
            </table>

            <h2>Payment History</h2>

            <table>
                <tr>
                    <th>Receipt No.</th><th>Date</th><th>Method</th>
                    <th>Status</th><th>Amount</th>
                </tr>
                ${paymentHTML || '<tr><td colspan="5">No payment records.</td></tr>'}
            </table>

            <p style="margin-top:40px;">
                Patient Signature: ____________________
                &nbsp;&nbsp;&nbsp;
                Authorized Signature: ____________________
            </p>

            <p class="subtitle" style="margin-top:30px;">
                Thank you for visiting MediCare Hospital.
            </p>

            <button class="print-button no-print" onclick="window.print()">
                Print Report
            </button>

        </body>
        </html>
    `);

    reportWindow.document.close();
    reportWindow.focus();
}


// ==========================================
// PAYMENT REPORT
// ==========================================

function generatePatientReport(paymentId) {

    const payment = getData("payments").find(function(p) {
        return String(p.id) === String(paymentId);
    });

    if (!payment) {
        alert("Payment record not found.");
        return;
    }

    generateFullPatientReport(payment.patientId, payment);
}


// ==========================================
// SETTINGS
// ==========================================

function showSettings() {

    pageTitle.textContent = "Settings";

    const patients = getData("patients").length;
    const appointments = getData("appointments").length;
    const payments = getData("payments").length;
    const medicalRecords = getData("medicalHistory").length;
    const prescriptions = getData("prescriptions").length;

    pageContent.innerHTML = `

        <div class="section-heading">
            <div>
                <h2>System Settings</h2>
                <p>MediCare application information and data backup.</p>
            </div>
        </div>

        <div class="content-card">

            <h3 class="card-title">
                <i class="fa-solid fa-hospital"></i>
                Hospital Information
            </h3>

            <div class="form-group">
                <label>Hospital Name</label>
                <input value="MediCare Hospital" readonly>
            </div>

            <div class="form-group">
                <label>System</label>
                <input value="Hospital Management System" readonly>
            </div>

            <div class="form-group">
                <label>Version</label>
                <input value="2.0" readonly>
            </div>

            <p style="font-size:12px;color:#8994a6;">
                This is a college demonstration project.
            </p>

        </div>

        <div class="content-card">

            <h3 class="card-title">
                <i class="fa-solid fa-database"></i>
                Data Backup & Restore
            </h3>

            <div class="stats-grid">

                <div class="stat-card">
                    <div class="stat-info">
                        <p>Patients</p>
                        <h2>${patients}</h2>
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-info">
                        <p>Appointments</p>
                        <h2>${appointments}</h2>
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-info">
                        <p>Payments</p>
                        <h2>${payments}</h2>
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-info">
                        <p>Medical Records</p>
                        <h2>${medicalRecords}</h2>
                    </div>
                </div>

            </div>

            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px;">

                <button class="btn btn-primary" id="downloadBackupBtn">
                    <i class="fa-solid fa-download"></i>
                    Download Backup
                </button>

                <button class="btn btn-light" id="restoreBackupBtn">
                    <i class="fa-solid fa-upload"></i>
                    Restore Backup
                </button>

            </div>

            <input type="file" id="backupFileInput"
                accept=".json,application/json" style="display:none;">

            <div style="
                background:#fff7ed;
                border:1px solid #fed7aa;
                border-radius:8px;
                padding:14px;
                margin-top:20px;
                color:#9a3412;
                font-size:12px;
                line-height:1.6;
            ">
                <strong>Important:</strong><br>
                Download backups regularly. Restoring a backup replaces
                your current records.
            </div>

        </div>
    `;

    document.getElementById("downloadBackupBtn").addEventListener("click", downloadBackup);

    document.getElementById("restoreBackupBtn").addEventListener("click", function() {
        document.getElementById("backupFileInput").click();
    });

    document.getElementById("backupFileInput").addEventListener("change", function() {
        restoreBackup(this);
    });
}


// ==========================================
// NAVIGATION
// ==========================================

function navigateTo(page) {

    document.querySelectorAll(".sidebar-menu li").forEach(function(item) {
        item.classList.remove("active");
    });

    const active = document.querySelector(
        '.sidebar-menu li[data-page="' + page + '"]'
    );

    if (active) {
        active.classList.add("active");
    }

    if (page === "dashboard") showDashboard();
    else if (page === "patients") showPatients();
    else if (page === "appointments") showAppointments();
    else if (page === "payments") showPayments();
    else if (page === "settings") showSettings();

    if (sidebar) {
        sidebar.classList.remove("open");
    }
}


// ==========================================
// GLOBAL EVENTS
// ==========================================

document.addEventListener("click", function(event) {

    const button = event.target.closest("[data-page]");

    if (button) {
        navigateTo(button.dataset.page);
    }
});

if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", function() {
        sidebar.classList.toggle("open");
    });
}


// ==========================================
// START APPLICATION
// ==========================================

updateDate();
showDashboard();

console.log("MediCare System Version 2.0 Started Successfully!");