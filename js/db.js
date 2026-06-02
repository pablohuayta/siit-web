/**
 * SIIT Web Portal - Database Abstraction Layer (db.js)
 *
 * Alterna entre modo local (LocalStorage + IndexedDB) y modo nube (Supabase)
 * según CONFIG.USE_CLOUD definido en config.js.
 *
 * Para cambiar de backend (ej. a Hostinger + MySQL via API REST):
 *   - Solo modifica este archivo y config.js.
 *   - El resto de la aplicación no cambia.
 *
 * API pública del módulo DB:
 *   DB.init()                         → Promise<void>  Carga datos iniciales
 *   DB.getData()                      → { team, projects, publications, activities }
 *   DB.saveCollection(type, items)    → Promise<void>  type: 'projects'|'publications'|'activities'
 *   DB.saveFile(projId, file)         → Promise<void>
 *   DB.getFile(projId)                → Promise<File|null>  (local) | null (cloud, usa getFileURL)
 *   DB.deleteFile(projId)             → Promise<void>
 *   DB.getFileURL(projId, fileName)   → Promise<string|null>
 *   DB.saveImage(projId, file)        → Promise<void>
 *   DB.getImage(projId)               → Promise<File|null>  (local) | null (cloud, usa getImageURL)
 *   DB.deleteImage(projId)            → Promise<void>
 *   DB.getImageURL(projId, imageName) → Promise<string|null>
 */

const DB = (() => {

    /* ------------------------------------------------------------------ */
    /*  IN-MEMORY CACHE                                                     */
    /* ------------------------------------------------------------------ */
    let _cache = { projects: null, publications: null, activities: null };
    let _initPromise = null;

    /* ------------------------------------------------------------------ */
    /*  SUPABASE CLIENT                                                     */
    /* ------------------------------------------------------------------ */
    let _sbClient = null;

    function _sb() {
        if (!_sbClient && CONFIG.USE_CLOUD) {
            _sbClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
        }
        return _sbClient;
    }

    /* ------------------------------------------------------------------ */
    /*  INDEXEDDB (LOCAL MODE)                                              */
    /* ------------------------------------------------------------------ */
    const IDB_NAME    = "SIIT_Files_DB";
    const IDB_VERSION = 2;
    const STORE_FILES  = "project_files";
    const STORE_IMAGES = "project_images";

    function _openIDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(IDB_NAME, IDB_VERSION);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_FILES))  db.createObjectStore(STORE_FILES);
                if (!db.objectStoreNames.contains(STORE_IMAGES)) db.createObjectStore(STORE_IMAGES);
            };
            req.onsuccess = (e) => resolve(e.target.result);
            req.onerror   = (e) => reject(e.target.error);
        });
    }

    function _idbPut(store, key, value) {
        return _openIDB().then(db => new Promise((resolve, reject) => {
            const tx = db.transaction(store, "readwrite");
            tx.objectStore(store).put(value, key).onsuccess = () => resolve(true);
            tx.onerror = (e) => reject(e.target.error);
        }));
    }

    function _idbGet(store, key) {
        return _openIDB().then(db => new Promise((resolve, reject) => {
            const tx  = db.transaction(store, "readonly");
            const req = tx.objectStore(store).get(key);
            req.onsuccess = (e) => resolve(e.target.result || null);
            req.onerror   = (e) => reject(e.target.error);
        }));
    }

    function _idbDelete(store, key) {
        return _openIDB().then(db => new Promise((resolve, reject) => {
            const tx = db.transaction(store, "readwrite");
            tx.objectStore(store).delete(key).onsuccess = () => resolve(true);
            tx.onerror = (e) => reject(e.target.error);
        }));
    }

    /* ------------------------------------------------------------------ */
    /*  INIT                                                                */
    /* ------------------------------------------------------------------ */
    async function init() {
        if (_initPromise) return _initPromise;
        _initPromise = CONFIG.USE_CLOUD ? _loadCloud() : Promise.resolve(_loadLocal());
        return _initPromise;
    }

    async function _loadCloud() {
        try {
            const sb = _sb();
            const [pj, pu, ac] = await Promise.all([
                sb.from('projects').select('*'),
                sb.from('publications').select('*'),
                sb.from('activities').select('*')
            ]);
            // Fallback a defaults si las tablas están vacías (primer uso)
            _cache.projects     = (pj.data && pj.data.length > 0) ? pj.data     : [...defaultProjects];
            _cache.publications = (pu.data && pu.data.length > 0) ? pu.data     : [...defaultPublications];
            _cache.activities   = (ac.data && ac.data.length > 0) ? ac.data     : [...defaultActivities];

            // Si era la primera carga, persistir defaults en Supabase
            if (!pj.data || pj.data.length === 0) _upsertAll('projects',     _cache.projects);
            if (!pu.data || pu.data.length === 0) _upsertAll('publications', _cache.publications);
            if (!ac.data || ac.data.length === 0) _upsertAll('activities',   _cache.activities);

        } catch (err) {
            console.warn("[DB] Supabase load failed, falling back to local:", err);
            _loadLocal();
        }
    }

    function _loadLocal() {
        const get = (key, def) => {
            const raw = localStorage.getItem(key);
            if (!raw) { localStorage.setItem(key, JSON.stringify(def)); return [...def]; }
            return JSON.parse(raw);
        };
        _cache.projects     = get("siit_projects",     defaultProjects);
        _cache.publications = get("siit_publications", defaultPublications);
        _cache.activities   = get("siit_activities",   defaultActivities);
    }

    /* ------------------------------------------------------------------ */
    /*  READ                                                                */
    /* ------------------------------------------------------------------ */
    function getData() {
        return {
            team:         defaultTeam,
            projects:     _cache.projects     || [],
            publications: _cache.publications || [],
            activities:   _cache.activities   || []
        };
    }

    /* ------------------------------------------------------------------ */
    /*  SAVE COLLECTION                                                     */
    /* ------------------------------------------------------------------ */
    async function saveCollection(type, items) {
        const key = type.toLowerCase(); // 'projects' | 'publications' | 'activities'
        _cache[key] = items;           // Update cache immediately (UI stays responsive)

        if (CONFIG.USE_CLOUD) {
            try {
                await _upsertAll(key, items);
            } catch (err) {
                console.error(`[DB] saveCollection(${key}) cloud error:`, err);
            }
        } else {
            localStorage.setItem(`siit_${key}`, JSON.stringify(items));
        }
    }

    async function _upsertAll(table, items) {
        const sb = _sb();
        if (items.length > 0) {
            const { error } = await sb.from(table).upsert(items, { onConflict: 'id' });
            if (error) throw error;
        }
        // Eliminar registros que ya no existen
        const { data: existing } = await sb.from(table).select('id');
        if (existing && existing.length > 0) {
            const currentIds = new Set(items.map(i => i.id));
            const toDelete   = existing.filter(r => !currentIds.has(r.id)).map(r => r.id);
            if (toDelete.length > 0) await sb.from(table).delete().in('id', toDelete);
        }
    }

    /* ------------------------------------------------------------------ */
    /*  FILE OPERATIONS                                                     */
    /* ------------------------------------------------------------------ */
    async function saveFile(projectId, file) {
        if (CONFIG.USE_CLOUD) {
            const path = `${projectId}/${file.name}`;
            // Eliminar versión anterior si existe
            await _sb().storage.from('project-files').remove([path]);
            const { error } = await _sb().storage.from('project-files').upload(path, file, { upsert: true });
            if (error) throw error;
        } else {
            return _idbPut(STORE_FILES, projectId, file);
        }
    }

    async function getFile(projectId) {
        if (CONFIG.USE_CLOUD) return null; // En modo nube usar getFileURL()
        return _idbGet(STORE_FILES, projectId);
    }

    async function deleteFile(projectId) {
        if (CONFIG.USE_CLOUD) {
            const { data: list } = await _sb().storage.from('project-files').list(projectId);
            if (list && list.length > 0) {
                await _sb().storage.from('project-files').remove(list.map(f => `${projectId}/${f.name}`));
            }
        } else {
            return _idbDelete(STORE_FILES, projectId);
        }
    }

    async function getFileURL(projectId, fileName) {
        if (!CONFIG.USE_CLOUD || !fileName) return null;
        const { data } = _sb().storage.from('project-files').getPublicUrl(`${projectId}/${fileName}`);
        return data?.publicUrl || null;
    }

    /* ------------------------------------------------------------------ */
    /*  IMAGE OPERATIONS                                                    */
    /* ------------------------------------------------------------------ */
    async function saveImage(projectId, file) {
        if (CONFIG.USE_CLOUD) {
            const path = `${projectId}/${file.name}`;
            await _sb().storage.from('project-images').remove([path]);
            const { error } = await _sb().storage.from('project-images').upload(path, file, { upsert: true });
            if (error) throw error;
        } else {
            return _idbPut(STORE_IMAGES, projectId, file);
        }
    }

    async function getImage(projectId) {
        if (CONFIG.USE_CLOUD) return null; // En modo nube usar getImageURL()
        return _idbGet(STORE_IMAGES, projectId);
    }

    async function deleteImage(projectId) {
        if (CONFIG.USE_CLOUD) {
            const { data: list } = await _sb().storage.from('project-images').list(projectId);
            if (list && list.length > 0) {
                await _sb().storage.from('project-images').remove(list.map(f => `${projectId}/${f.name}`));
            }
        } else {
            return _idbDelete(STORE_IMAGES, projectId);
        }
    }

    async function getImageURL(projectId, imageName) {
        if (!CONFIG.USE_CLOUD || !imageName) return null;
        const { data } = _sb().storage.from('project-images').getPublicUrl(`${projectId}/${imageName}`);
        return data?.publicUrl || null;
    }

    /* ------------------------------------------------------------------ */
    /*  PUBLIC API                                                          */
    /* ------------------------------------------------------------------ */
    /*  AUTH (Supabase Auth)                                               */
    /* ------------------------------------------------------------------ */
    async function signIn(email, password) {
        if (!CONFIG.USE_CLOUD) return { error: null }; // modo local siempre OK
        const { data, error } = await _sb().auth.signInWithPassword({ email, password });
        return { data, error };
    }

    async function signOut() {
        if (!CONFIG.USE_CLOUD) return;
        await _sb().auth.signOut();
    }

    async function getSession() {
        if (!CONFIG.USE_CLOUD) return null;
        const { data } = await _sb().auth.getSession();
        return data?.session || null;
    }

    /* ------------------------------------------------------------------ */
    return {
        init,
        getData,
        saveCollection,
        saveFile,   getFile,   deleteFile,  getFileURL,
        saveImage,  getImage,  deleteImage, getImageURL,
        signIn, signOut, getSession
    };

})();

// Auto-iniciar en cuanto el script carga (antes del DOMContentLoaded)
// Los módulos app.js y admin.js solo deben hacer: await DB.init()
DB.init();
