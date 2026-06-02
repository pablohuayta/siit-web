/**
 * SIIT Web Portal - System Configuration
 * Defines global environment variables and credentials for Supabase integration.
 *
 * IMPORTANTE: Este archivo contiene credenciales sensibles.
 * Está incluido en .gitignore — NO lo subas al repositorio público.
 * Para colaboradores: copia config.example.js y renómbralo a config.js.
 */

const CONFIG = {
    // Set to true to connect to Supabase in production.
    // Set to false to run in offline local mode (LocalStorage & IndexedDB).
    USE_CLOUD: true,

    // Supabase credentials.
    // Obtain these from your Supabase Dashboard -> Project Settings -> API
    SUPABASE_URL: "https://xegiydxafrouarjxgdat.supabase.co",
    SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhlZ2l5ZHhhZnJvdWFyanhnZGF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg4MDUyMzYsImV4cCI6MjA2NDM4MTIzNn0.W7EtqKhCJO2g03b0pNNIU-WmvAlpQ5sMrOF8KFBcgqk",

    // Admin login email registered under Supabase Authentication
    ADMIN_EMAIL: "pabloorlandohuayta@gmail.com"
};
