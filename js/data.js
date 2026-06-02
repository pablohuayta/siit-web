/**
 * SIIT Web Portal - Data & Translations Module
 * Contains default mock data and multi-language translation strings.
 * Includes local storage persistence logic for admin modifications.
 */

// 1. Translations Dictionary (Bilingual: ES / EN)
const translations = {
    es: {
        // Navigation
        nav_home: "Inicio",
        nav_about: "Nosotros",
        nav_projects: "Proyectos",
        nav_publications: "Publicaciones",
        nav_activities: "Actividades",
        nav_team: "Equipo",
        nav_admin: "Admin Portal",
        
        // General
        btn_close: "Cerrar",
        btn_save: "Guardar",
        btn_cancel: "Cancelar",
        btn_delete: "Eliminar",
        btn_edit: "Editar",
        btn_add: "Agregar Nuevo",
        btn_export: "Exportar Datos JSON",
        btn_import: "Importar Datos",
        btn_login: "Iniciar Sesión",
        btn_logout: "Cerrar Sesión",
        
        // Hero Section
        hero_tagline: "Semillero de Investigación de la UNH",
        hero_title: "Systems Investigation and Innovation Team & IT",
        hero_desc: "Fomentando el avance científico y tecnológico en la Universidad Nacional de Huancavelica a través de la automatización, telecomunicaciones y gestión estratégica de tecnologías de información.",
        hero_btn_explore: "Explorar Proyectos",
        hero_btn_contact: "Ver Resolución",
        stat_members: "Miembros Activos",
        stat_projects: "Proyectos en Desarrollo",
        stat_publications: "Publicaciones Científicas",
        stat_lines: "Líneas de Investigación",

        // About Section
        about_title: "Sobre Nosotros",
        about_subtitle: "Semillero de Investigación en Ingeniería de Sistemas",
        about_desc_1: "El grupo de Semilleros de Investigación **\"SYSTEMS INVESTIGATION AND INNOVATION TEAM & IT\" (SIIT)** fue establecido formalmente mediante la Resolución Rectoral N° 0069-2026-R-UNH de la Universidad Nacional de Huancavelica.",
        about_desc_2: "Adscrito a la Escuela Profesional de Ingeniería de Sistemas bajo la Facultad de Ingeniería Electrónica-Sistemas, nuestro propósito fundamental es capacitar, motivar y liderar a estudiantes de pregrado en la formulación, desarrollo y publicación de proyectos de base tecnológica que impacten positivamente a la sociedad y la región de Huancavelica.",
        about_lines_title: "Nuestras Líneas de Investigación",
        line_auto_title: "Automatización",
        line_auto_desc: "Diseño y despliegue de sistemas ciberfísicos, robótica aplicada y automatización de procesos agrícolas e industriales.",
        line_comm_title: "Comunicación",
        line_comm_desc: "Estudio e implementación de redes de sensores inalámbricos, IoT, protocolos de transmisión y telecomunicaciones avanzadas.",
        line_it_title: "Gestión de TI",
        line_it_desc: "Gobernanza digital, seguridad de la información, auditoría de sistemas e innovación en plataformas de software.",
        about_res_badge: "Reconocimiento Oficial",
        about_res_title: "Resolución N° 0069-2026-R-UNH",
        about_res_desc: "Documento oficial del Rectorado de la UNH emitido el 3 de febrero de 2026, mediante el cual se aprueba y reconoce formalmente la constitución del semillero.",
        about_res_btn: "Ver PDF de Resolución",

        // Projects Section
        projects_title: "Proyectos de Investigación",
        projects_subtitle: "Desarrollos tecnológicos con impacto real",
        projects_search_placeholder: "Buscar proyectos...",
        projects_filter_all: "Todos",
        projects_filter_auto: "Automatización",
        projects_filter_comm: "Comunicación",
        projects_filter_it: "Gestión de TI",
        project_status_active: "En Curso",
        project_status_completed: "Finalizado",
        project_authors: "Autores",
        project_line: "Línea",
        project_date: "Fecha de Inicio",

        // Publications Section
        pub_title: "Publicaciones Científicas",
        pub_subtitle: "Contribución al conocimiento académico y científico",
        pub_journal: "Revista / Conferencia",
        pub_link: "Ver Publicación",
        pub_no_link: "Enlace no disponible",

        // Activities Section
        act_title: "Actividades y Noticias",
        act_subtitle: "¿Qué estamos haciendo hoy en SIIT?",
        act_timeline_title: "Línea de Tiempo de Hitos",

        // Team Section
        team_title: "Nuestro Equipo",
        team_subtitle: "Talento y dedicación académica",
        team_role_mentor: "Asesor / Mentor Científico",
        team_role_coord: "Estudiante Coordinador",
        team_role_seed: "Estudiante Semilla",
        team_view_profile: "Ver Perfil",
        
        // Footer
        footer_rights: "Todos los derechos reservados. Semillero SIIT - Universidad Nacional de Huancavelica.",
        footer_disclaimer: "Portal web de desarrollo y divulgación académica y científica.",

        // Admin Section
        admin_title: "Portal de Gestión (SIIT Dashboard)",
        admin_subtitle: "Administra los contenidos dinámicos del portal",
        admin_login_title: "Acceso Administrativo",
        admin_login_desc: "Ingresa la contraseña de seguridad para gestionar los proyectos, publicaciones y actividades.",
        admin_pass_placeholder: "Ingresa la contraseña...",
        admin_err_pass: "Contraseña incorrecta. Por favor intente de nuevo.",
        admin_welcome: "Bienvenido, Administrador de SIIT",
        admin_tab_projects: "Proyectos",
        admin_tab_pubs: "Publicaciones",
        admin_tab_acts: "Actividades",
        admin_col_title: "Título",
        admin_col_date: "Fecha",
        admin_col_status: "Estado",
        admin_col_actions: "Acciones",
        admin_form_add_proj: "Agregar Proyecto",
        admin_form_edit_proj: "Editar Proyecto",
        admin_form_add_pub: "Agregar Publicación",
        admin_form_edit_pub: "Editar Publicación",
        admin_form_add_act: "Agregar Actividad",
        admin_form_edit_act: "Editar Actividad",
        admin_fields_general: "Información General",
        admin_fields_es: "Contenido en Español",
        admin_fields_en: "Contenido en Inglés (Traducción)",
        
        // Form Fields
        field_title_es: "Título (Español)",
        field_title_en: "Título (Inglés)",
        field_desc_es: "Descripción (Español)",
        field_desc_en: "Descripción (Inglés)",
        field_authors: "Autores / Integrantes",
        field_line: "Línea de Investigación",
        field_status: "Estado del Proyecto",
        field_date: "Fecha de Publicación / Inicio",
        field_journal: "Revista Científica / Evento",
        field_link: "Enlace Externo / PDF",
        field_image: "Imagen de Portada del Proyecto (JPG / PNG / WEBP)",
        field_image_hint: "Selecciona una imagen para mostrar en la tarjeta del proyecto (recomendado: 800×450 px).",
        field_image_current: "Imagen actual:",
        btn_remove_image: "Quitar Imagen",
        field_file: "Documento del Proyecto (PDF / DOCX)",
        field_file_hint: "Selecciona un archivo PDF o DOCX para adjuntar al proyecto.",
        field_file_current: "Archivo actual:",
        btn_remove_file: "Quitar Archivo",
        btn_download_file: "Descargar Documento",
        preview_title: "Previsualización del Documento",
        preview_not_available: "La previsualización en vivo no está disponible para archivos DOCX. Puedes descargar el documento para leerlo utilizando el botón a continuación."
    },
    en: {
        // Navigation
        nav_home: "Home",
        nav_about: "About Us",
        nav_projects: "Projects",
        nav_publications: "Publications",
        nav_activities: "Activities",
        nav_team: "Team",
        nav_admin: "Admin Portal",
        
        // General
        btn_close: "Close",
        btn_save: "Save",
        btn_cancel: "Cancel",
        btn_delete: "Delete",
        btn_edit: "Edit",
        btn_add: "Add New",
        btn_export: "Export JSON Data",
        btn_import: "Import Data",
        btn_login: "Login",
        btn_logout: "Logout",
        
        // Hero Section
        hero_tagline: "UNH Research Seedbed Group",
        hero_title: "Systems Investigation and Innovation Team & IT",
        hero_desc: "Promoting scientific and technological advancement at the Universidad Nacional de Huancavelica through automation, telecommunications, and strategic management of information technologies.",
        hero_btn_explore: "Explore Projects",
        hero_btn_contact: "View Resolution",
        stat_members: "Active Members",
        stat_projects: "Projects in Development",
        stat_publications: "Scientific Papers",
        stat_lines: "Research Lines",

        // About Section
        about_title: "About Us",
        about_subtitle: "Systems Engineering Research Seedbed",
        about_desc_1: "The Research Seedbed group **\"SYSTEMS INVESTIGATION AND INNOVATION TEAM & IT\" (SIIT)** was formally established by Rectoral Resolution N° 0069-2026-R-UNH of the Universidad Nacional de Huancavelica.",
        about_desc_2: "Affiliated to the Systems Engineering Professional School under the Faculty of Electronic-Systems Engineering, our fundamental purpose is to train, motivate, and lead undergraduate students in formulating, developing, and publishing technology-based projects that positively impact society and the Huancavelica region.",
        about_lines_title: "Our Lines of Research",
        line_auto_title: "Automation",
        line_auto_desc: "Design and deployment of cyber-physical systems, applied robotics, and automation of agricultural and industrial processes.",
        line_comm_title: "Communication",
        line_comm_desc: "Study and implementation of wireless sensor networks, IoT, transmission protocols, and advanced telecommunications.",
        line_it_title: "IT Management",
        line_it_desc: "Digital governance, information security, systems auditing, and software platform innovation.",
        about_res_badge: "Official Recognition",
        about_res_title: "Resolution N° 0069-2026-R-UNH",
        about_res_desc: "Official document of the UNH Rectorate issued on February 3, 2026, which formally approves and recognizes the constitution of the seedbed.",
        about_res_btn: "View Resolution PDF",

        // Projects Section
        projects_title: "Research Projects",
        projects_subtitle: "Technological developments with real impact",
        projects_search_placeholder: "Search projects...",
        projects_filter_all: "All",
        projects_filter_auto: "Automation",
        projects_filter_comm: "Communication",
        projects_filter_it: "IT Management",
        project_status_active: "In Progress",
        project_status_completed: "Completed",
        project_authors: "Authors",
        project_line: "Line",
        project_date: "Start Date",

        // Publications Section
        pub_title: "Scientific Publications",
        pub_subtitle: "Contribution to academic and scientific knowledge",
        pub_journal: "Journal / Conference",
        pub_link: "View Publication",
        pub_no_link: "Link unavailable",

        // Activities Section
        act_title: "Activities and News",
        act_subtitle: "What are we doing today at SIIT?",
        act_timeline_title: "Milestones Timeline",

        // Team Section
        team_title: "Our Team",
        team_subtitle: "Talent and academic dedication",
        team_role_mentor: "Scientific Advisor / Mentor",
        team_role_coord: "Student Coordinator",
        team_role_seed: "Seed Student",
        team_view_profile: "View Profile",
        
        // Footer
        footer_rights: "All rights reserved. SIIT Group - Universidad Nacional de Huancavelica.",
        footer_disclaimer: "Web portal for development and academic and scientific dissemination.",

        // Admin Section
        admin_title: "Management Portal (SIIT Dashboard)",
        admin_subtitle: "Manage dynamic portal contents",
        admin_login_title: "Administrative Access",
        admin_login_desc: "Enter the security password to manage projects, publications, and activities.",
        admin_pass_placeholder: "Enter password...",
        admin_err_pass: "Incorrect password. Please try again.",
        admin_welcome: "Welcome, SIIT Administrator",
        admin_tab_projects: "Projects",
        admin_tab_pubs: "Publications",
        admin_tab_acts: "Activities",
        admin_col_title: "Title",
        admin_col_date: "Date",
        admin_col_status: "Status",
        admin_col_actions: "Actions",
        admin_form_add_proj: "Add Project",
        admin_form_edit_proj: "Edit Project",
        admin_form_add_pub: "Add Publication",
        admin_form_edit_pub: "Edit Publication",
        admin_form_add_act: "Add Activity",
        admin_form_edit_act: "Edit Activity",
        admin_fields_general: "General Information",
        admin_fields_es: "Spanish Content",
        admin_fields_en: "English Content (Translation)",
        
        // Form Fields
        field_title_es: "Title (Spanish)",
        field_title_en: "Title (English)",
        field_desc_es: "Description (Spanish)",
        field_desc_en: "Description (English)",
        field_authors: "Authors / Members",
        field_line: "Research Line",
        field_status: "Project Status",
        field_date: "Publication / Start Date",
        field_journal: "Scientific Journal / Event",
        field_link: "External Link / PDF",
        field_image: "Project Cover Image (JPG / PNG / WEBP)",
        field_image_hint: "Select an image to show on the project card (recommended: 800×450 px).",
        field_image_current: "Current image:",
        btn_remove_image: "Remove Image",
        field_file: "Project Document (PDF / DOCX)",
        field_file_hint: "Select a PDF or DOCX file to attach to the project.",
        field_file_current: "Current file:",
        btn_remove_file: "Remove File",
        btn_download_file: "Download Document",
        preview_title: "Document Preview",
        preview_not_available: "Live preview is not available for DOCX files. You can download the document to read it using the button below."
    }
};

const defaultTeam = [
    {
        id: "mentor-1",
        name: "Dr. Alex Sandro LANDEO QUISPE",
        roleKey: "team_role_mentor",
        email: "alex.landeo@unh.edu.pe",
        image: "assets/mentor.jpg", // placeholder, can be replaced
        bio_es: "Docente ordinario e investigador de la Escuela Profesional de Ingeniería de Sistemas de la UNH. Especialista en automatización, robótica y sistemas inteligentes.",
        bio_en: "Senior professor and researcher at the UNH Systems Engineering Professional School. Specialist in automation, robotics, and intelligent systems.",
        github: "#",
        linkedin: "#"
    },
    {
        id: "coord-1",
        name: "Álvaro Angel BUJAICO HUAYHUA",
        roleKey: "team_role_coord",
        email: "alvaro.bujaico@unh.edu.pe",
        image: "assets/alvaro.jpg",
        bio_es: "Estudiante de Ingeniería de Sistemas, líder fundador y coordinador estudiantil del semillero SIIT. Apasionado por el desarrollo de software de alta calidad y la IoT.",
        bio_en: "Systems Engineering student, founding leader and student coordinator of the SIIT research group. Passionate about high-quality software development and IoT.",
        github: "https://github.com",
        linkedin: "https://linkedin.com"
    },
    {
        id: "seed-1",
        name: "Pablo Orlando HUAYTA ALMONACID",
        roleKey: "team_role_seed",
        email: "pablo.huayta@unh.edu.pe",
        image: "assets/pablo.jpg",
        bio_es: "Estudiante semilla de Ingeniería de Sistemas. Enfocado en la gestión de tecnologías de la información, seguridad informática y optimización de redes locales.",
        bio_en: "Systems Engineering seed student. Focused on IT management, computer security, and local network optimization.",
        github: "https://github.com",
        linkedin: "https://linkedin.com"
    },
    {
        id: "seed-2",
        name: "Omar Uriel CAPCHA GOMEZ",
        roleKey: "team_role_seed",
        email: "omar.capcha@unh.edu.pe",
        image: "assets/omar.jpg",
        bio_es: "Estudiante semilla de Ingeniería de Sistemas. Apasionado por la electrónica, robótica e implementación de algoritmos de automatización inteligente.",
        bio_en: "Systems Engineering seed student. Passionate about electronics, robotics, and implementing intelligent automation algorithms.",
        github: "https://github.com",
        linkedin: "https://linkedin.com"
    },
    {
        id: "seed-3",
        name: "Maycol Manuel CRUZ GAVILAN",
        roleKey: "team_role_seed",
        email: "maycol.cruz@unh.edu.pe",
        image: "assets/maycol.jpg",
        bio_es: "Estudiante semilla de Ingeniería de Sistemas. Especializado en redes inalámbricas, telemetría y protocolos de comunicación rural de largo alcance.",
        bio_en: "Systems Engineering seed student. Specialized in wireless networks, telemetry, and long-range rural communication protocols.",
        github: "https://github.com",
        linkedin: "https://linkedin.com"
    },
    {
        id: "seed-4",
        name: "Kevin Stalim Armando MATAMOROS ATAUCUSI",
        roleKey: "team_role_seed",
        email: "kevin.matamoros@unh.edu.pe",
        image: "assets/kevin.jpg",
        bio_es: "Estudiante semilla de Ingeniería de Sistemas. Desarrollador web full-stack enfocado en el despliegue de plataformas científicas interactivas y visualización de datos.",
        bio_en: "Systems Engineering seed student. Full-stack web developer focused on the deployment of interactive scientific platforms and data visualization.",
        github: "https://github.com",
        linkedin: "https://linkedin.com"
    }
];

// 3. Default Projects Data
const defaultProjects = [
    {
        id: "proj-1",
        title_es: "Sistema Inteligente de Telemetría Agrícola Basado en IoT para la Región Huancavelica",
        title_en: "IoT-Based Intelligent Agricultural Telemetry System for the Huancavelica Region",
        desc_es: "Despliegue de nodos sensores de bajo costo para el monitoreo en tiempo real de humedad del suelo, temperatura y radiación en cultivos altoandinos, optimizando el uso de recursos hídricos mediante LoRaWAN.",
        desc_en: "Deployment of low-cost sensor nodes for real-time monitoring of soil moisture, temperature, and radiation in high-Andean crops, optimizing water resource utilization through LoRaWAN.",
        authors: "Álvaro Bujaico, Maycol Cruz, Omar Capcha",
        line: "comm", // auto, comm, it
        status: "active", // active, completed
        date: "2026-03-15",
        image: ""
    },
    {
        id: "proj-2",
        title_es: "Auditoría y Directrices de Ciberseguridad bajo ISO 27001 para Municipalidades Locales",
        title_en: "ISO 27001 Cybersecurity Audit and Guidelines for Local Municipalities",
        desc_es: "Análisis de vulnerabilidades e implementación de un modelo de Sistema de Gestión de Seguridad de la Información (SGSI) adaptado a las capacidades técnicas de los gobiernos locales en la provincia de Huancavelica.",
        desc_en: "Vulnerability analysis and implementation of an Information Security Management System (ISMS) model adapted to the technical capacities of local governments in the Huancavelica province.",
        authors: "Pablo Huayta, Dr. Alex Landeo",
        line: "it",
        status: "active",
        date: "2026-04-01",
        image: ""
    },
    {
        id: "proj-3",
        title_es: "Diseño e Implementación de un Brazo Robótico Clasificador de Semillas de Papa Nativa",
        title_en: "Design and Implementation of a Robotic Arm for Sorting Native Potato Seeds",
        desc_es: "Desarrollo de un prototipo robótico controlado por computadora con visión artificial básica para clasificar tubérculos de papa nativa según su tamaño y calidad fitosanitaria.",
        desc_en: "Development of a computer-controlled robotic prototype with basic computer vision to classify native potato tubers according to size and phytosanitary quality.",
        authors: "Omar Capcha, Kevin Matamoros, Dr. Alex Landeo",
        line: "auto",
        status: "completed",
        date: "2026-01-10",
        image: ""
    }
];

// 4. Default Publications Data
const defaultPublications = [
    {
        id: "pub-1",
        title_es: "Nodos IoT de Bajo Costo para Monitoreo de Cultivos en Zonas de Helada: Desafíos y Lecciones",
        title_en: "Low-Cost IoT Nodes for Crop Monitoring in Frost-Prone Zones: Challenges and Lessons",
        authors: "Bujaico, A., Cruz, M., Landeo, A.",
        journal: "IEEE Congreso Internacional de Ingeniería de Sistemas (2026)",
        link: "https://ieeexplore.ieee.org",
        date: "2026-05-10"
    },
    {
        id: "pub-2",
        title_es: "Gobierno Digital y Ciberseguridad en el Sector Público Rural: Una Evaluación en Huancavelica",
        title_en: "Digital Government and Cybersecurity in the Rural Public Sector: An Evaluation in Huancavelica",
        authors: "Huayta, P., Landeo, A.",
        journal: "Revista Peruana de Computación y Sistemas (2026)",
        link: "#",
        date: "2026-04-20"
    }
];

// 5. Default Activities / News Data
const defaultActivities = [
    {
        id: "act-1",
        title_es: "Reconocimiento Oficial de nuestro Semillero SIIT",
        title_en: "Official Recognition of our SIIT Research Group",
        desc_es: "El Rectorado de la UNH emitió formalmente la Resolución N° 0069-2026-R-UNH, reconociendo oficialmente nuestras actividades, integrantes y líneas de investigación.",
        desc_en: "The UNH Rectorate formally issued Resolution N° 0069-2026-R-UNH, officially recognizing our activities, members, and research lines.",
        date: "2026-02-03",
        image: ""
    },
    {
        id: "act-2",
        title_es: "Taller Interno: Fundamentos de Telecomunicaciones y LoRaWAN",
        title_en: "Internal Workshop: Fundamentals of Telecommunications and LoRaWAN",
        desc_es: "Capacitación práctica dictada por el mentor Dr. Alex Landeo sobre configuraciones de red inalámbrica de largo alcance para los estudiantes semilla de Ingeniería de Sistemas.",
        desc_en: "Practical training given by advisor Dr. Alex Landeo on long-range wireless network configurations for Systems Engineering seed students.",
        date: "2026-04-18",
        image: ""
    }
];

/* ==========================================================================
   6. DATA API — delega a DB (db.js) que alterna entre local y Supabase
   ========================================================================== */

/** Retorna los datos desde el caché en memoria (síncrono, siempre actualizado). */
function getSIITData() {
    return DB.getData();
}

/**
 * Guarda una colección completa.
 * Actualiza el caché en memoria de inmediato y persiste en background.
 * @param {string} type  'projects' | 'publications' | 'activities'
 * @param {Array}  data  Array completo de items
 */
function saveSIITData(type, data) {
    DB.saveCollection(type, data); // async fire-and-forget; caché se actualiza síncronamente
}

/** Restablece datos a los valores por defecto y recarga la página. */
async function resetSIITDataToDefault() {
    await DB.saveCollection('projects',     defaultProjects);
    await DB.saveCollection('publications', defaultPublications);
    await DB.saveCollection('activities',   defaultActivities);
    window.location.reload();
}

/* ==========================================================================
   7. FILE & IMAGE API — wrappers sobre DB (mantiene compatibilidad con admin.js)
   ========================================================================== */

async function saveProjectFile(projectId, file)   { return DB.saveFile(projectId, file); }
async function getProjectFile(projectId)           { return DB.getFile(projectId); }
async function deleteProjectFile(projectId)        { return DB.deleteFile(projectId); }

async function saveProjectImage(projectId, file)  { return DB.saveImage(projectId, file); }
async function getProjectImage(projectId)          { return DB.getImage(projectId); }
async function deleteProjectImage(projectId)       { return DB.deleteImage(projectId); }

/* ==========================================================================
   8. HELPERS UNIFICADOS (local blob URL o URL pública de Supabase)
   ========================================================================== */

/**
 * Devuelve la URL de la imagen de portada de un proyecto.
 * - Modo nube : URL pública de Supabase Storage.
 * - Modo local: Object URL creado desde IndexedDB.
 * @returns {Promise<string|null>}
 */
async function getProjectImageSrc(proj) {
    if (!proj.imageName) return null;
    if (CONFIG.USE_CLOUD) {
        return DB.getImageURL(proj.id, proj.imageName);
    }
    const file = await DB.getImage(proj.id);
    return file ? URL.createObjectURL(file) : null;
}

/**
 * Devuelve la URL del documento adjunto de un proyecto.
 * - Modo nube : URL pública de Supabase Storage.
 * - Modo local: Object URL creado desde IndexedDB.
 * @returns {Promise<string|null>}
 */
async function getProjectFileSrc(proj) {
    if (!proj.fileName) return null;
    if (CONFIG.USE_CLOUD) {
        return DB.getFileURL(proj.id, proj.fileName);
    }
    const file = await DB.getFile(proj.id);
    return file ? URL.createObjectURL(file) : null;
}


