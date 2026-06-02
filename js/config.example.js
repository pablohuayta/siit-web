/**
 * SIIT Web Portal - Plantilla de Configuración
 *
 * INSTRUCCIONES:
 *   1. Copia este archivo y renómbralo a: config.js
 *   2. Completa los valores con tus credenciales de Supabase.
 *   3. Nunca subas config.js al repositorio (ya está en .gitignore).
 *
 * Dónde obtener las credenciales:
 *   Supabase Dashboard → Project Settings → API
 */

const CONFIG = {
    // true  → usa Supabase (producción)
    // false → usa LocalStorage + IndexedDB (modo offline / desarrollo)
    USE_CLOUD: true,

    // URL del proyecto Supabase
    SUPABASE_URL: "https://TU_PROYECTO.supabase.co",

    // Clave pública (anon) de Supabase
    SUPABASE_ANON_KEY: "TU_SUPABASE_ANON_KEY",

    // Email del administrador (opcional, para referencia)
    ADMIN_EMAIL: "tu_email@ejemplo.com"
};
