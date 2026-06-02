/**
 * SIIT Web Portal - Administrative Dashboard Module
 * Manages secure login, CRUD operations for dynamic data, and backup exporting.
 */

// Configuration
const ADMIN_PASSWORD_HASH = "1fba94652c8d20ae81fcf02a9755b60709b73ea09d1577766c986de9cb6f0c0d"; // SHA-256 of "siit2026"

// State
let activeAdminTab = "projects";
let shouldDeleteCurrentFile = false; // flag to delete project file on save
let shouldDeleteCurrentImage = false; // flag to delete project image on save

// Initialize Dashboard
document.addEventListener("DOMContentLoaded", async () => {
    await DB.init(); // Esperar a que la BD esté lista (Supabase o local)
    initAdminLogin();
    initAdminTabs();
    initCrudForms();
    await checkAdminLoginState(); // Verificar si ya hay sesión activa (ej. recarga de página)
});

// SHA-256 Hashing helper using standard Web Crypto API
async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

/* ==========================================================================
   1. SECURE ACCESS CONTROL (LOGIN & SESSION)
   Usa Supabase Auth cuando USE_CLOUD=true, hash local cuando USE_CLOUD=false.
   ========================================================================== */
function initAdminLogin() {
    const loginForm = document.getElementById("admin-login-form");
    const passwordInput = document.getElementById("admin-password-input");
    const errorMsg = document.getElementById("login-error-msg");
    const togglePassBtn = document.getElementById("btn-toggle-password");
    const logoutBtn = document.getElementById("admin-btn-logout");
    const exportBtn = document.getElementById("admin-btn-export");

    // Toggle password visibility
    togglePassBtn.addEventListener("click", () => {
        const isPass = passwordInput.getAttribute("type") === "password";
        passwordInput.setAttribute("type", isPass ? "text" : "password");
        togglePassBtn.textContent = isPass ? "🙈" : "👁️";
    });

    // Form Submission
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const password = passwordInput.value;

        if (CONFIG.USE_CLOUD) {
            // Login con Supabase Auth (email en CONFIG.ADMIN_EMAIL + contraseña ingresada)
            errorMsg.style.display = "none";
            const { error } = await DB.signIn(CONFIG.ADMIN_EMAIL, password);
            if (!error) {
                passwordInput.value = "";
                checkAdminLoginState();
            } else {
                errorMsg.style.display = "block";
                passwordInput.value = "";
                passwordInput.focus();
            }
        } else {
            // Modo local: verificar hash SHA-256
            const hashedVal = await sha256(password);
            if (hashedVal === ADMIN_PASSWORD_HASH) {
                sessionStorage.setItem("siit_admin_logged", "true");
                passwordInput.value = "";
                errorMsg.style.display = "none";
                checkAdminLoginState();
            } else {
                errorMsg.style.display = "block";
                passwordInput.value = "";
                passwordInput.focus();
            }
        }
    });

    // Logout
    logoutBtn.addEventListener("click", async () => {
        await DB.signOut();
        sessionStorage.removeItem("siit_admin_logged");
        checkAdminLoginState();
    });

    // Export Backup Data
    exportBtn.addEventListener("click", () => {
        exportBackupJSON();
    });
}

// Checks state and toggles showing login card or dashboard panel
async function checkAdminLoginState() {
    let isLogged = false;

    if (CONFIG.USE_CLOUD) {
        // Verificar sesión activa en Supabase
        const session = await DB.getSession();
        isLogged = !!session;
    } else {
        isLogged = sessionStorage.getItem("siit_admin_logged") === "true";
    }

    const loginCard = document.getElementById("admin-login-card");
    const dashboardContainer = document.getElementById("admin-dashboard-container");

    if (isLogged) {
        loginCard.style.display = "none";
        dashboardContainer.style.display = "block";
        renderAdminDashboard();
    } else {
        loginCard.style.display = "block";
        dashboardContainer.style.display = "none";
    }
}

/* ==========================================================================
   2. DASHBOARD TABS
   ========================================================================== */
function initAdminTabs() {
    const tabButtons = document.querySelectorAll(".admin-tab-btn");
    const tabPanes = document.querySelectorAll(".admin-tab-pane");

    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            tabButtons.forEach(b => b.classList.remove("active"));
            tabPanes.forEach(p => p.classList.remove("active"));

            btn.classList.add("active");
            activeAdminTab = btn.getAttribute("data-tab");
            
            const targetPane = document.getElementById(`admin-pane-${activeAdminTab}`);
            if (targetPane) targetPane.classList.add("active");
        });
    });
}

/* ==========================================================================
   3. ADMIN DASHBOARD RENDER TABLES
   ========================================================================== */
function renderAdminDashboard() {
    const data = getSIITData();
    
    renderAdminProjectsTable(data.projects);
    renderAdminPublicationsTable(data.publications);
    renderAdminActivitiesTable(data.activities);
}

function renderAdminProjectsTable(projects) {
    const tbody = document.getElementById("admin-projects-table-body");
    tbody.innerHTML = "";

    projects.forEach(proj => {
        const tr = document.createElement("tr");
        const title = currentLang === "es" ? proj.title_es : proj.title_en;
        const lineText = translations[currentLang][`projects_filter_${proj.line}`];
        const statusText = translations[currentLang][`project_status_${proj.status}`];

        tr.innerHTML = `
            <td><strong>${title}</strong></td>
            <td>${lineText}</td>
            <td><span class="project-status status-${proj.status}">${statusText}</span></td>
            <td>
                <div class="admin-actions-cell">
                    <button class="btn btn-secondary admin-btn-action" onclick="openEditProjectModal('${proj.id}')">✏️ ${translations[currentLang].btn_edit}</button>
                    <button class="btn btn-danger admin-btn-action" onclick="deleteProjectItem('${proj.id}')">🗑️ ${translations[currentLang].btn_delete}</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderAdminPublicationsTable(pubs) {
    const tbody = document.getElementById("admin-publications-table-body");
    tbody.innerHTML = "";

    pubs.forEach(pub => {
        const tr = document.createElement("tr");
        const title = currentLang === "es" ? pub.title_es : pub.title_en;

        tr.innerHTML = `
            <td><strong>${title}</strong></td>
            <td>${pub.authors}</td>
            <td>${pub.date}</td>
            <td>
                <div class="admin-actions-cell">
                    <button class="btn btn-secondary admin-btn-action" onclick="openEditPubModal('${pub.id}')">✏️ ${translations[currentLang].btn_edit}</button>
                    <button class="btn btn-danger admin-btn-action" onclick="deletePubItem('${pub.id}')">🗑️ ${translations[currentLang].btn_delete}</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderAdminActivitiesTable(activities) {
    const tbody = document.getElementById("admin-activities-table-body");
    tbody.innerHTML = "";

    activities.forEach(act => {
        const tr = document.createElement("tr");
        const title = currentLang === "es" ? act.title_es : act.title_en;

        tr.innerHTML = `
            <td><strong>${title}</strong></td>
            <td>${act.date}</td>
            <td>
                <div class="admin-actions-cell">
                    <button class="btn btn-secondary admin-btn-action" onclick="openEditActModal('${act.id}')">✏️ ${translations[currentLang].btn_edit}</button>
                    <button class="btn btn-danger admin-btn-action" onclick="deleteActItem('${act.id}')">🗑️ ${translations[currentLang].btn_delete}</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

/* ==========================================================================
   4. CRUD FORM CONTROLS & MODALS
   ========================================================================== */
function initCrudForms() {
    // MODAL TRIGGERS
    document.getElementById("btn-add-project").onclick = openAddProjectModal;
    document.getElementById("btn-add-publication").onclick = openAddPubModal;
    document.getElementById("btn-add-activity").onclick = openAddActModal;

    // File remove trigger
    document.getElementById("btn-project-form-remove-file").onclick = () => {
        shouldDeleteCurrentFile = true;
        document.getElementById("project-form-current-file-container").style.display = "none";
        document.getElementById("project-form-file").value = "";
    };

    // Image remove trigger
    document.getElementById("btn-project-form-remove-image").onclick = () => {
        shouldDeleteCurrentImage = true;
        document.getElementById("project-form-current-image-container").style.display = "none";
        document.getElementById("project-form-image-file").value = "";
    };

    // MODAL CLOSE CONTROLS
    // Projects modal close
    setupModalClose("modal-project", "modal-project-close", "modal-project-cancel");
    // Publications modal close
    setupModalClose("modal-publication", "modal-pub-close", "modal-pub-cancel");
    // Activities modal close
    setupModalClose("modal-activity", "modal-act-close", "modal-act-cancel");

    // FORM SUBMISSIONS
    setupProjectFormSubmit();
    setupPubFormSubmit();
    setupActFormSubmit();
}

function setupModalClose(modalId, closeBtnId, cancelBtnId) {
    const modal = document.getElementById(modalId);
    const closeBtn = document.getElementById(closeBtnId);
    const cancelBtn = document.getElementById(cancelBtnId);

    const closeModal = () => modal.classList.remove("active");

    closeBtn.onclick = closeModal;
    cancelBtn.onclick = closeModal;
    modal.onclick = (e) => {
        if (e.target === modal) closeModal();
    };
}

/* --- A. PROJECTS CRUD --- */
function openAddProjectModal() {
    document.getElementById("modal-project-title").setAttribute("data-translate", "admin_form_add_proj");
    document.getElementById("form-project").reset();
    document.getElementById("project-form-id").value = "";
    
    // Reset file states
    document.getElementById("project-form-file").value = "";
    document.getElementById("project-form-current-file-container").style.display = "none";
    shouldDeleteCurrentFile = false;

    // Reset image states
    document.getElementById("project-form-image-file").value = "";
    document.getElementById("project-form-current-image-container").style.display = "none";
    shouldDeleteCurrentImage = false;

    // Refresh translation just in case
    applyTranslations();
    document.getElementById("modal-project").classList.add("active");
}

window.openEditProjectModal = async function(id) {
    const data = getSIITData();
    const proj = data.projects.find(p => p.id === id);
    if (!proj) return;

    document.getElementById("modal-project-title").setAttribute("data-translate", "admin_form_edit_proj");
    applyTranslations();

    // Reset file inputs
    document.getElementById("project-form-file").value = "";
    shouldDeleteCurrentFile = false;

    // Reset image inputs
    document.getElementById("project-form-image-file").value = "";
    shouldDeleteCurrentImage = false;

    // Fill form fields
    document.getElementById("project-form-id").value = proj.id;
    document.getElementById("project-form-line").value = proj.line;
    document.getElementById("project-form-status").value = proj.status;
    document.getElementById("project-form-authors").value = proj.authors;
    document.getElementById("project-form-date").value = proj.date;
    document.getElementById("project-form-title-es").value = proj.title_es;
    document.getElementById("project-form-desc-es").value = proj.desc_es;
    document.getElementById("project-form-title-en").value = proj.title_en;
    document.getElementById("project-form-desc-en").value = proj.desc_en;

    // Document File Preview Handler
    const fileContainer = document.getElementById("project-form-current-file-container");
    const fileLink = document.getElementById("project-form-current-file-link");

    if (proj.fileName) {
        fileContainer.style.display = "flex";
        fileLink.textContent = `${proj.fileName} (${formatBytes(proj.fileSize)})`;
        try {
            const url = await getProjectFileSrc(proj);
            if (url) {
                fileLink.href = url;
                if (!CONFIG.USE_CLOUD) fileLink.download = proj.fileName;
            } else {
                fileLink.removeAttribute("href");
            }
        } catch (err) {
            console.error("Error loading project file:", err);
            fileLink.removeAttribute("href");
        }
    } else {
        fileContainer.style.display = "none";
    }

    // Cover Image Preview Handler
    const imageContainer = document.getElementById("project-form-current-image-container");
    const imagePreview = document.getElementById("project-form-current-image-preview");
    const imageName = document.getElementById("project-form-current-image-name");

    if (proj.imageName) {
        imageContainer.style.display = "flex";
        imageName.textContent = proj.imageName;
        try {
            const url = await getProjectImageSrc(proj);
            if (url) imagePreview.src = url;
        } catch (err) {
            console.error("Error loading project image:", err);
        }
    } else {
        imageContainer.style.display = "none";
        imagePreview.src = "";
    }

    document.getElementById("modal-project").classList.add("active");
};

function setupProjectFormSubmit() {
    const form = document.getElementById("form-project");
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const id = document.getElementById("project-form-id").value;
        const data = getSIITData();
        const fileInput = document.getElementById("project-form-file");
        const file = fileInput.files[0];
        const imageInput = document.getElementById("project-form-image-file");
        const imageFile = imageInput.files[0];
        
        const projId = id || "proj-" + Date.now();
        
        let fileName = "";
        let fileSize = 0;
        let imageName = "";
        let imageSize = 0;

        // If editing, preserve old file info unless removed or changed
        if (id) {
            const oldProj = data.projects.find(p => p.id === id);
            if (oldProj) {
                if (!shouldDeleteCurrentFile) {
                    fileName = oldProj.fileName || "";
                    fileSize = oldProj.fileSize || 0;
                }
                if (!shouldDeleteCurrentImage) {
                    imageName = oldProj.imageName || "";
                    imageSize = oldProj.imageSize || 0;
                }
            }
        }

        // If a new document is uploaded
        if (file) {
            fileName = file.name;
            fileSize = file.size;
        }

        // If a new image is uploaded
        if (imageFile) {
            imageName = imageFile.name;
            imageSize = imageFile.size;
        }

        const newProj = {
            id: projId,
            line: document.getElementById("project-form-line").value,
            status: document.getElementById("project-form-status").value,
            authors: document.getElementById("project-form-authors").value,
            date: document.getElementById("project-form-date").value,
            title_es: document.getElementById("project-form-title-es").value,
            desc_es: document.getElementById("project-form-desc-es").value,
            title_en: document.getElementById("project-form-title-en").value,
            desc_en: document.getElementById("project-form-desc-en").value,
            fileName: fileName,
            fileSize: fileSize,
            imageName: imageName,
            imageSize: imageSize
        };

        // Guardar documento (errores de storage no bloquean el guardado del proyecto)
        if (file) {
            try { await saveProjectFile(projId, file); }
            catch (err) { console.warn("Error subiendo documento:", err); }
        } else if (shouldDeleteCurrentFile) {
            try { await deleteProjectFile(projId); } catch (_) {}
        }

        // Guardar imagen (errores de storage no bloquean el guardado del proyecto)
        if (imageFile) {
            try { await saveProjectImage(projId, imageFile); }
            catch (err) { console.warn("Error subiendo imagen:", err); }
        } else if (shouldDeleteCurrentImage) {
            try { await deleteProjectImage(projId); } catch (_) {}
        }

        if (id) {
            // Edit existing
            const index = data.projects.findIndex(p => p.id === id);
            if (index !== -1) data.projects[index] = newProj;
        } else {
            // Add new
            data.projects.push(newProj);
        }

        saveSIITData("projects", data.projects);
        document.getElementById("modal-project").classList.remove("active");

        // Refresh views
        renderAllContent();
        renderAdminDashboard();
    });
}

window.deleteProjectItem = async function(id) {
    const label = currentLang === "es" ? "¿Está seguro de eliminar este proyecto?" : "Are you sure you want to delete this project?";
    if (window.confirm(label)) {
        const data = getSIITData();
        const filtered = data.projects.filter(p => p.id !== id);
        
        saveSIITData("projects", filtered);
        
        // Also delete file and image from IndexedDB
        await deleteProjectFile(id);
        await deleteProjectImage(id);
        
        renderAllContent();
        renderAdminDashboard();
    }
};

/* --- B. PUBLICATIONS CRUD --- */
function openAddPubModal() {
    document.getElementById("modal-publication-title").setAttribute("data-translate", "admin_form_add_pub");
    document.getElementById("form-publication").reset();
    document.getElementById("pub-form-id").value = "";
    
    applyTranslations();
    document.getElementById("modal-publication").classList.add("active");
}

window.openEditPubModal = function(id) {
    const data = getSIITData();
    const pub = data.publications.find(p => p.id === id);
    if (!pub) return;

    document.getElementById("modal-publication-title").setAttribute("data-translate", "admin_form_edit_pub");
    applyTranslations();

    // Fill fields
    document.getElementById("pub-form-id").value = pub.id;
    document.getElementById("pub-form-authors").value = pub.authors;
    document.getElementById("pub-form-date").value = pub.date;
    document.getElementById("pub-form-journal").value = pub.journal;
    document.getElementById("pub-form-link").value = pub.link || "";
    document.getElementById("pub-form-title-es").value = pub.title_es;
    document.getElementById("pub-form-title-en").value = pub.title_en;

    document.getElementById("modal-publication").classList.add("active");
};

function setupPubFormSubmit() {
    const form = document.getElementById("form-publication");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const id = document.getElementById("pub-form-id").value;
        const data = getSIITData();
        
        const newPub = {
            id: id || "pub-" + Date.now(),
            authors: document.getElementById("pub-form-authors").value,
            date: document.getElementById("pub-form-date").value,
            journal: document.getElementById("pub-form-journal").value,
            link: document.getElementById("pub-form-link").value || "#",
            title_es: document.getElementById("pub-form-title-es").value,
            title_en: document.getElementById("pub-form-title-en").value
        };

        if (id) {
            const index = data.publications.findIndex(p => p.id === id);
            if (index !== -1) data.publications[index] = newPub;
        } else {
            data.publications.push(newPub);
        }

        saveSIITData("publications", data.publications);
        document.getElementById("modal-publication").classList.remove("active");
        
        renderAllContent();
        renderAdminDashboard();
    });
}

window.deletePubItem = function(id) {
    const label = currentLang === "es" ? "¿Está seguro de eliminar esta publicación?" : "Are you sure you want to delete this publication?";
    if (window.confirm(label)) {
        const data = getSIITData();
        const filtered = data.publications.filter(p => p.id !== id);
        
        saveSIITData("publications", filtered);
        renderAllContent();
        renderAdminDashboard();
    }
};

/* --- C. ACTIVITIES CRUD --- */
function openAddActModal() {
    document.getElementById("modal-activity-title").setAttribute("data-translate", "admin_form_add_act");
    document.getElementById("form-activity").reset();
    document.getElementById("act-form-id").value = "";
    
    applyTranslations();
    document.getElementById("modal-activity").classList.add("active");
}

window.openEditActModal = function(id) {
    const data = getSIITData();
    const act = data.activities.find(a => a.id === id);
    if (!act) return;

    document.getElementById("modal-activity-title").setAttribute("data-translate", "admin_form_edit_act");
    applyTranslations();

    // Fill fields
    document.getElementById("act-form-id").value = act.id;
    document.getElementById("act-form-date").value = act.date;
    document.getElementById("act-form-image").value = act.image || "";
    document.getElementById("act-form-title-es").value = act.title_es;
    document.getElementById("act-form-desc-es").value = act.desc_es;
    document.getElementById("act-form-title-en").value = act.title_en;
    document.getElementById("act-form-desc-en").value = act.desc_en;

    document.getElementById("modal-activity").classList.add("active");
};

function setupActFormSubmit() {
    const form = document.getElementById("form-activity");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const id = document.getElementById("act-form-id").value;
        const data = getSIITData();
        
        const newAct = {
            id: id || "act-" + Date.now(),
            date: document.getElementById("act-form-date").value,
            image: document.getElementById("act-form-image").value,
            title_es: document.getElementById("act-form-title-es").value,
            desc_es: document.getElementById("act-form-desc-es").value,
            title_en: document.getElementById("act-form-title-en").value,
            desc_en: document.getElementById("act-form-desc-en").value
        };

        if (id) {
            const index = data.activities.findIndex(a => a.id === id);
            if (index !== -1) data.activities[index] = newAct;
        } else {
            data.activities.push(newAct);
        }

        saveSIITData("activities", data.activities);
        document.getElementById("modal-activity").classList.remove("active");
        
        renderAllContent();
        renderAdminDashboard();
    });
}

window.deleteActItem = function(id) {
    const label = currentLang === "es" ? "¿Está seguro de eliminar esta actividad?" : "Are you sure you want to delete this activity?";
    if (window.confirm(label)) {
        const data = getSIITData();
        const filtered = data.activities.filter(a => a.id !== id);
        
        saveSIITData("activities", filtered);
        renderAllContent();
        renderAdminDashboard();
    }
};

/* ==========================================================================
   5. BACKUP DATA EXPORTER (DOWNLOAD JSON BACKUP)
   ========================================================================== */
function exportBackupJSON() {
    const currentData = getSIITData();
    
    // We only need projects, publications, and activities (dynamic content)
    const backupData = {
        projects: currentData.projects,
        publications: currentData.publications,
        activities: currentData.activities
    };
    
    const jsonString = JSON.stringify(backupData, null, 4);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(jsonString);
    
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataUri);
    downloadAnchor.setAttribute('download', `siit_backup_data_${Date.now()}.json`);
    
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    document.body.removeChild(downloadAnchor);
}

// Utility: Format File Bytes to human readable string
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
