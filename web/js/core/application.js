
/* ============================================
   DATA STRUCTURES VISUALIZER
   APPLICATION
   ============================================ */

import { initializeWasm } from "../wasm/wasm-loader.js";
import { StructureManager } from "./structure-manager.js";


/* ============================================
   APPLICATION
   ============================================ */

export class Application {

    constructor({
        wasmInitializer = initializeWasm
    } = {}) {

        if (typeof wasmInitializer !== "function") {
            throw new TypeError(
                "Il caricatore WebAssembly deve essere una funzione."
            );
        }

        this.wasmInitializer = wasmInitializer;

        this.wasmModule = null;

        this.structureManager = null;

        this.initialized = false;

        this.initializingPromise = null;

        this.destroyed = false;
    }


    /* ========================================
       INTERNAL VALIDATION
       ======================================== */

    ensureAlive() {

        if (this.destroyed) {
            throw new Error(
                "L'applicazione è stata distrutta."
            );
        }
    }


    ensureInitialized() {

        this.ensureAlive();

        if (!this.initialized) {
            throw new Error(
                "L'applicazione non è stata inizializzata."
            );
        }
    }


    /* ========================================
       APPLICATION INITIALIZATION
       ======================================== */

    initialize() {

        this.ensureAlive();

        if (this.initialized) {
            return Promise.resolve(this);
        }

        if (this.initializingPromise) {
            return this.initializingPromise;
        }

        this.initializingPromise = this.initializeInternal();

        return this.initializingPromise;
    }


    async initializeInternal() {

        try {

            console.info("[APP] Avvio dell'applicazione...");

            const wasmModule = await this.wasmInitializer();

            this.ensureAlive();

            console.info("[APP] Motore WebAssembly pronto.");

            this.initializeStructureManager(wasmModule);

            console.info(
                "[APP] Struttura attiva:",
                this.getActiveStructureName()
            );

            console.info(
                "[APP] Inizializzazione completata."
            );

            return this;

        } catch (error) {

            if (this.structureManager) {
                this.structureManager.destroy();
            }

            this.wasmModule = null;

            this.structureManager = null;

            this.initialized = false;

            throw error;

        } finally {

            this.initializingPromise = null;
        }
    }


    /* ========================================
       STRUCTURE MANAGER
       ======================================== */

    initializeStructureManager(wasmModule) {

        this.ensureAlive();

        if (!wasmModule) {
            throw new Error(
                "Il modulo WebAssembly non è stato fornito."
            );
        }

        if (this.structureManager) {
            return this.structureManager;
        }

        const manager = new StructureManager(wasmModule);

        try {

            manager.initialize();

            this.wasmModule = wasmModule;

            this.structureManager = manager;

            this.initialized = true;

            console.info(
                "[APP] Gestore delle strutture inizializzato."
            );

            return manager;

        } catch (error) {

            manager.destroy();

            throw error;
        }
    }


    getStructureManager() {

        this.ensureInitialized();

        return this.structureManager;
    }


    /* ========================================
       ACTIVE STRUCTURE
       ======================================== */

    getActiveStructure() {

        this.ensureInitialized();

        return this.structureManager.getActiveStructure();
    }


    getActiveStructureName() {

        this.ensureInitialized();

        return this.structureManager.getActiveStructureName();
    }


    /* ========================================
       STRUCTURE SELECTION
       ======================================== */

    selectStructure(name) {

        this.ensureInitialized();

        return this.structureManager.selectStructure(name);
    }


    /* ========================================
       APPLICATION STATE
       ======================================== */

    isInitialized() {

        return this.initialized;
    }


    /* ========================================
       RESOURCE MANAGEMENT
       ======================================== */

    destroy() {

        if (this.destroyed) {
            return;
        }

        if (this.structureManager) {
            this.structureManager.destroy();
        }

        this.structureManager = null;

        this.wasmModule = null;

        this.initialized = false;

        this.destroyed = true;

        console.info(
            "[APP] Applicazione distrutta."
        );
    }

}
