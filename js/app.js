/**
 * SIIT Web Portal - Core App Logic
 * Manages SPA Routing, Bilingual Translation, Dark Mode, and Public rendering.
 */

// Global State
let currentLang = localStorage.getItem("siit_lang") || "es";
let currentTheme = localStorage.getItem("siit_theme") || "dark";
let activeFilter = "all";
let searchQuery = "";

// Initialize App
document.addEventListener("DOMContentLoaded", async () => {
    await DB.init(); // Esperar a que la BD (local o Supabase) esté lista
    initTheme();
    initLanguage();
    initRouting();
    initMobileMenu();
    initSearchAndFilters();
    renderAllContent();

    // Listen to hash changes for SPA navigation
    window.addEventListener("hashchange", handleRouting);
});

/* ==========================================================================
   1. SPA ROUTING & NAVIGATION
   ========================================================================== */
function initRouting() {
    // If no hash is present, default to #home
    if (!window.location.hash) {
        window.location.hash = "#home";
    } else {
        handleRouting();
    }
}

function handleRouting() {
    const hash = window.location.hash || "#home";
    
    // Hide all sections, show active one
    const sections = document.querySelectorAll(".spa-section");
    sections.forEach(sec => {
        sec.classList.remove("active-section");
    });
    
    const activeSection = document.querySelector(hash);
    if (activeSection) {
        activeSection.classList.add("active-section");
        
        // Scroll to top of section (accounting for fixed header)
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Update active nav menu item
    const navItems = document.querySelectorAll(".nav-item");
    navItems.forEach(item => {
        item.classList.remove("active");
        if (item.getAttribute("href") === hash) {
            item.classList.add("active");
        }
    });

    // Close mobile menu on navigate
    const navMenu = document.getElementById("nav-menu");
    const mobileBtn = document.getElementById("mobile-menu-btn");
    navMenu.classList.remove("active");
    mobileBtn.classList.remove("active");
}

function initMobileMenu() {
    const mobileBtn = document.getElementById("mobile-menu-btn");
    const navMenu = document.getElementById("nav-menu");

    mobileBtn.addEventListener("click", () => {
        mobileBtn.classList.toggle("active");
        navMenu.classList.toggle("active");
    });
}

/* ==========================================================================
   2. THEME SWITCHING (DARK/LIGHT)
   ========================================================================== */
function initTheme() {
    const body = document.body;
    const toggleBtn = document.getElementById("theme-toggle");

    // Apply stored theme
    body.className = `${currentTheme}-theme`;

    toggleBtn.addEventListener("click", () => {
        currentTheme = currentTheme === "light" ? "dark" : "light";
        body.className = `${currentTheme}-theme`;
        localStorage.setItem("siit_theme", currentTheme);
    });
}

/* ==========================================================================
   3. TRANSLATION ENGINE & BILINGUAL SUPPORT
   ========================================================================== */
function initLanguage() {
    const btnEs = document.getElementById("btn-lang-es");
    const btnEn = document.getElementById("btn-lang-en");

    // Set initial button active state
    if (currentLang === "es") {
        btnEs.classList.add("active");
        btnEn.classList.remove("active");
    } else {
        btnEs.classList.remove("active");
        btnEn.classList.add("active");
    }

    // Apply translations initially
    applyTranslations();

    // Event listeners
    btnEs.addEventListener("click", () => {
        if (currentLang !== "es") {
            currentLang = "es";
            btnEs.classList.add("active");
            btnEn.classList.remove("active");
            localStorage.setItem("siit_lang", currentLang);
            applyTranslations();
            renderAllContent(); // Re-render content to apply translations
        }
    });

    btnEn.addEventListener("click", () => {
        if (currentLang !== "en") {
            currentLang = "en";
            btnEs.classList.remove("active");
            btnEn.classList.add("active");
            localStorage.setItem("siit_lang", currentLang);
            applyTranslations();
            renderAllContent(); // Re-render content to apply translations
        }
    });
}

// Translate all elements with data-translate attributes
function applyTranslations() {
    const elements = document.querySelectorAll("[data-translate]");
    elements.forEach(el => {
        const key = el.getAttribute("data-translate");
        if (translations[currentLang] && translations[currentLang][key]) {
            let translatedText = translations[currentLang][key];
            
            // Simple Markdown Bold parser (**text** -> <strong>text</strong>)
            if (translatedText.includes("**")) {
                translatedText = translatedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                el.innerHTML = translatedText;
            } else {
                el.textContent = translatedText;
            }
        }
    });

    // Translate placeholders
    const inputs = document.querySelectorAll("[data-translate-placeholder]");
    inputs.forEach(input => {
        const key = input.getAttribute("data-translate-placeholder");
        if (translations[currentLang] && translations[currentLang][key]) {
            input.setAttribute("placeholder", translations[currentLang][key]);
        }
    });
}

/* ==========================================================================
   4. DATA RENDERING FUNCTIONS
   ========================================================================== */
function renderAllContent() {
    const data = getSIITData();
    
    updateStatsAndCounts(data);
    renderProjects(data.projects);
    renderPublications(data.publications);
    renderActivities(data.activities);
    renderTeam(data.team);
}

// Update stats numbers in the Hero and local variables
function updateStatsAndCounts(data) {
    const mem = document.getElementById("stat-count-members");
    const proj = document.getElementById("stat-count-projects");
    const pub = document.getElementById("stat-count-publications");
    if (mem) mem.textContent = data.team.length;
    if (proj) proj.textContent = data.projects.length;
    if (pub) pub.textContent = data.publications.length;
}

// Render team section
function renderTeam(teamList) {
    const grid = document.getElementById("team-grid-content");
    if (!grid) return;
    grid.innerHTML = "";

    teamList.forEach(member => {
        const card = document.createElement("div");
        card.className = "team-card glass";
        
        const bio = currentLang === "es" ? member.bio_es : member.bio_en;
        const role = translations[currentLang][member.roleKey] || member.roleKey;
        
        card.innerHTML = `
            <div class="team-image-box">
                <img src="${member.image}" class="team-img" alt="${member.name}" onerror="this.onerror=null; this.src='data:image/svg+xml;charset=utf-8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%25%22 height=%22100%25%22 viewBox=%220 0 1 1%22/>';">
            </div>
            <div class="team-info">
                <div class="team-info-header">
                    <h3 class="team-name">${member.name}</h3>
                    <span class="team-role">${role}</span>
                </div>
                <p class="team-bio">${bio}</p>
                <div class="team-links">
                    <a href="mailto:${member.email}" class="team-link-icon" title="Email">✉️ ${member.email}</a>
                    ${member.github && member.github !== "#" ? `<a href="${member.github}" target="_blank" class="team-link-icon" title="GitHub">💻 GitHub</a>` : ""}
                    ${member.linkedin && member.linkedin !== "#" ? `<a href="${member.linkedin}" target="_blank" class="team-link-icon" title="LinkedIn">👔 LinkedIn</a>` : ""}
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Render activities (timeline)
function renderActivities(activitiesList) {
    const timeline = document.getElementById("activities-timeline-content");
    if (!timeline) return;
    timeline.innerHTML = "";

    if (activitiesList.length === 0) {
        timeline.innerHTML = `<p style="text-align: center; color: var(--text-muted);">No active events.</p>`;
        return;
    }

    // Sort by date descending
    const sorted = [...activitiesList].sort((a, b) => new Date(b.date) - new Date(a.date));

    sorted.forEach((act, idx) => {
        const isLeft = idx % 2 === 0;
        const item = document.createElement("div");
        item.className = `timeline-item ${isLeft ? 'left' : 'right'}`;

        const title = currentLang === "es" ? act.title_es : act.title_en;
        const desc = currentLang === "es" ? act.desc_es : act.desc_en;
        
        // Format Date
        const dateOptions = { year: 'numeric', month: 'long', day: 'numeric' };
        const formattedDate = new Date(act.date).toLocaleDateString(currentLang === 'es' ? 'es-ES' : 'en-US', dateOptions);

        item.innerHTML = `
            <div class="timeline-card">
                <span class="timeline-date">${formattedDate}</span>
                <h3>${title}</h3>
                <p>${desc}</p>
            </div>
        `;
        timeline.appendChild(item);
    });
}

// Render publications
function renderPublications(publicationsList) {
    const list = document.getElementById("publications-list-content");
    if (!list) return;
    list.innerHTML = "";

    if (publicationsList.length === 0) {
        list.innerHTML = `<p style="text-align: center; color: var(--text-muted);">No publications registered yet.</p>`;
        return;
    }

    // Sort by date descending
    const sorted = [...publicationsList].sort((a, b) => new Date(b.date) - new Date(a.date));

    sorted.forEach(pub => {
        const card = document.createElement("div");
        card.className = "publication-card glass";

        const title = currentLang === "es" ? pub.title_es : pub.title_en;
        const dateOptions = { year: 'numeric', month: 'long' };
        const formattedDate = new Date(pub.date).toLocaleDateString(currentLang === 'es' ? 'es-ES' : 'en-US', dateOptions);

        const hasLink = pub.link && pub.link !== "#";
        const linkBtnHtml = hasLink 
            ? `<a href="${pub.link}" target="_blank" class="btn btn-secondary btn-icon pub-btn">
                <span>📄</span> <span data-translate="pub_link">${translations[currentLang].pub_link}</span>
               </a>`
            : `<span class="pub-btn-disabled" data-translate="pub_no_link">${translations[currentLang].pub_no_link}</span>`;

        card.innerHTML = `
            <div class="pub-info">
                <h3>${title}</h3>
                <div class="pub-meta">
                    <span><strong>${translations[currentLang].project_authors}:</strong> ${pub.authors}</span>
                    <span><strong>${translations[currentLang].pub_journal}:</strong> ${pub.journal}</span>
                    <span>📅 ${formattedDate}</span>
                </div>
            </div>
            <div class="pub-actions">
                ${linkBtnHtml}
            </div>
        `;
        list.appendChild(card);
    });
}

// Render projects with current search & filters
function renderProjects(projectsList) {
    const grid = document.getElementById("projects-grid-content");
    if (!grid) return;
    grid.innerHTML = "";

    let filtered = projectsList.filter(proj => {
        // Line Filter
        const matchesLine = activeFilter === "all" || proj.line === activeFilter;
        
        // Search Filter
        const title = (currentLang === "es" ? proj.title_es : proj.title_en).toLowerCase();
        const desc = (currentLang === "es" ? proj.desc_es : proj.desc_en).toLowerCase();
        const authors = proj.authors.toLowerCase();
        
        const matchesSearch = searchQuery === "" || 
            title.includes(searchQuery) || 
            desc.includes(searchQuery) || 
            authors.includes(searchQuery);

        return matchesLine && matchesSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 40px 0;">No projects match your criteria.</div>`;
        return;
    }

    filtered.forEach(proj => {
        const card = document.createElement("div");
        card.className = "project-card glass";

        const title = currentLang === "es" ? proj.title_es : proj.title_en;
        const desc = currentLang === "es" ? proj.desc_es : proj.desc_en;
        
        const lineText = translations[currentLang][`projects_filter_${proj.line}`];
        const statusText = translations[currentLang][`project_status_${proj.status}`];

        card.innerHTML = `
            <div class="project-card-image-wrap" id="proj-img-wrap-${proj.id}">
                <div class="project-card-image-placeholder line-${proj.line}">
                    <span class="proj-placeholder-icon">🔬</span>
                </div>
            </div>
            <div class="project-card-body">
                <div class="project-card-header">
                    <span class="project-badge line-${proj.line}">${lineText}</span>
                    <span class="project-status status-${proj.status}">${statusText}</span>
                </div>
                <h3>${title}</h3>
                <p>${desc}</p>
            </div>
            <div class="project-card-footer">
                <span class="project-author-meta" title="${proj.authors}">${proj.authors}</span>
                <button class="btn-detail" onclick="openProjectDetail('${proj.id}')">
                    <span data-translate="team_view_profile">Detalle</span> &rarr;
                </button>
            </div>
        `;
        grid.appendChild(card);

        // Async: carga imagen (local blob URL o URL pública de Supabase)
        if (proj.imageName) {
            getProjectImageSrc(proj).then(url => {
                if (url) {
                    const wrap = document.getElementById(`proj-img-wrap-${proj.id}`);
                    if (wrap) {
                        const img = document.createElement("img");
                        img.src = url;
                        img.className = "project-card-image";
                        img.alt = title;
                        img.onerror = () => {
                            wrap.innerHTML = `<div class="project-card-image-placeholder line-${proj.line}"><span class="proj-placeholder-icon">🔬</span></div>`;
                        };
                        wrap.innerHTML = "";
                        wrap.appendChild(img);
                    }
                }
            }).catch(() => {/* silently ignore */});
        }
    });
}

/* ==========================================================================
   5. SEARCH AND FILTERS SETUP
   ========================================================================== */
function initSearchAndFilters() {
    const searchInput = document.getElementById("projects-search");
    const filterButtons = document.querySelectorAll("#projects-filters .filter-btn");
    if (!searchInput || !filterButtons || filterButtons.length === 0) return;

    // Search input handler
    searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        const data = getSIITData();
        renderProjects(data.projects);
    });

    // Filter buttons handler
    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            // Remove active classes
            filterButtons.forEach(b => b.classList.remove("active"));
            
            // Set active class
            btn.classList.add("active");
            activeFilter = btn.getAttribute("data-filter");
            
            const data = getSIITData();
            renderProjects(data.projects);
        });
    });
}

/* ==========================================================================
   6. PUBLIC PROJECT DETAIL MODAL
   ========================================================================== */
let activeDetailObjectURL = null;

window.openProjectDetail = async function(projectId) {
    const data = getSIITData();
    const proj = data.projects.find(p => p.id === projectId);
    if (!proj) return;

    const modal = document.getElementById("modal-project-detail");
    
    // Fill text content
    const title = currentLang === "es" ? proj.title_es : proj.title_en;
    const desc = currentLang === "es" ? proj.desc_es : proj.desc_en;
    
    document.getElementById("detail-project-title").textContent = title;
    document.getElementById("detail-project-desc").textContent = desc;
    document.getElementById("detail-project-authors").textContent = proj.authors;
    
    const formattedDate = new Date(proj.date).toLocaleDateString(currentLang === 'es' ? 'es-ES' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    document.getElementById("detail-project-date").textContent = formattedDate;

    // Line Badge
    const lineText = translations[currentLang][`projects_filter_${proj.line}`];
    const badge = document.getElementById("detail-project-badge");
    badge.textContent = lineText;
    badge.className = `detail-badge line-${proj.line}`;

    // Status
    const statusText = translations[currentLang][`project_status_${proj.status}`];
    const statusVal = document.getElementById("detail-project-status");
    statusVal.textContent = statusText;
    statusVal.className = `meta-val status-${proj.status}`;

    // --- Cover Image ---
    const imageWrap = document.getElementById("detail-project-image-wrap");
    const detailImg = document.getElementById("detail-project-image");
    const imgPlaceholder = document.getElementById("detail-project-placeholder");
    let coverObjURL = null; // solo se usa en modo local para revocar después

    // Reset
    imageWrap.style.display = "none";
    imgPlaceholder.style.display = "none";
    detailImg.src = "";

    if (proj.imageName) {
        try {
            const imgUrl = await getProjectImageSrc(proj);
            if (imgUrl) {
                if (!CONFIG.USE_CLOUD) coverObjURL = imgUrl; // guardar ref para revocar
                detailImg.src = imgUrl;
                detailImg.alt = title;
                imageWrap.style.display = "block";
            } else {
                imgPlaceholder.className = `detail-cover-placeholder line-${proj.line}`;
                imgPlaceholder.style.display = "block";
            }
        } catch (err) {
            imgPlaceholder.className = `detail-cover-placeholder line-${proj.line}`;
            imgPlaceholder.style.display = "block";
        }
    }

    const docSection = document.getElementById("detail-project-document-section");
    const pdfPreview = document.getElementById("detail-project-pdf-preview");
    const pdfIframe = document.getElementById("detail-project-pdf-iframe");
    const docxPreview = document.getElementById("detail-project-docx-preview");
    const docxName = document.getElementById("detail-project-docx-name");
    const docxSize = document.getElementById("detail-project-docx-size");
    const downloadBtn = document.getElementById("btn-detail-project-download");

    // Limpiar URL anterior (solo modo local)
    if (activeDetailObjectURL && !CONFIG.USE_CLOUD) {
        URL.revokeObjectURL(activeDetailObjectURL);
        activeDetailObjectURL = null;
    }
    pdfIframe.src = "";

    if (proj.fileName) {
        docSection.style.display = "block";
        try {
            const fileUrl = await getProjectFileSrc(proj);
            if (fileUrl) {
                if (!CONFIG.USE_CLOUD) activeDetailObjectURL = fileUrl;
                downloadBtn.href = fileUrl;
                downloadBtn.download = proj.fileName;

                const isPdf = proj.fileName.toLowerCase().endsWith(".pdf");

                if (isPdf) {
                    pdfPreview.style.display = "block";
                    docxPreview.style.display = "none";
                    pdfIframe.src = fileUrl;
                } else {
                    pdfPreview.style.display = "none";
                    docxPreview.style.display = "flex";
                    docxName.textContent = proj.fileName;
                    docxSize.textContent = formatBytes(proj.fileSize);
                }
            } else {
                docSection.style.display = "none";
            }
        } catch (err) {
            console.error("Error loading project file:", err);
            docSection.style.display = "none";
        }
    } else {
        docSection.style.display = "none";
    }

    // Open Modal
    modal.classList.add("active");

    // Close controls
    const closeBtn = document.getElementById("modal-detail-close");
    const footerCloseBtn = document.getElementById("modal-detail-btn-close");
    
    const closeModal = () => {
        modal.classList.remove("active");
        pdfIframe.src = "";
        if (activeDetailObjectURL) {
            URL.revokeObjectURL(activeDetailObjectURL);
            activeDetailObjectURL = null;
        }
        if (coverObjURL) {
            URL.revokeObjectURL(coverObjURL);
            coverObjURL = null;
            detailImg.src = "";
        }
        imageWrap.style.display = "none";
        imgPlaceholder.style.display = "none";
    };

    closeBtn.onclick = closeModal;
    footerCloseBtn.onclick = closeModal;
    
    modal.onclick = (e) => {
        if (e.target === modal) closeModal();
    };
};

// Utility: Format File Bytes to human readable string
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
