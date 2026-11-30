
/* ============================================
   DATA STRUCTURES VISUALIZER
   STRUCTURE MANAGER
   ============================================ */

import { DynamicArrayAdapter } from "../structures/dynamic-array.js";
import { LinkedListAdapter } from "../structures/linked-list.js";
import { StackAdapter } from "../structures/stack.js";
import { QueueAdapter } from "../structures/queue.js";


/* ============================================
   AVAILABLE STRUCTURES
   ============================================ */

const STRUCTURE_DEFINITIONS = {

    "dynamic-array": {
        label: "Array dinamico",
        Adapter: DynamicArrayAdapter
    },

    "linked-list": {
        label: "Lista concatenata",
        Adapter: LinkedListAdapter
    },

    "stack": {
        label: "Pila",
        Adapter: StackAdapter
    },

    "queue": {
        label: "Coda",
        Adapter: QueueAdapter
    }

};


/* ============================================
   STRUCTURE MANAGER
   ============================================ */

export class StructureManager {

    constructor(wasmModule) {

        if (!wasmModule) {
            throw new Error(
                "Il modulo WebAssembly non è stato fornito."
            );
        }

        this.wasmModule = wasmModule;

        this.structures = new Map();

        this.activeStructure = null;

        this.initialized = false;

        this.destroyed = false;
    }


    /* ========================================
       INTERNAL VALIDATION
       ======================================== */

    ensureAlive() {

        if (this.destroyed) {
            throw new Error(
                "Lo StructureManager è stato distrutto."
            );
        }
    }


    ensureInitialized() {

        this.ensureAlive();

        if (!this.initialized) {
            throw new Error(
                "Lo StructureManager non è stato inizializzato."
            );
        }
    }


    validateStructureName(name) {

        if (
            typeof name !== "string" ||
            !Object.hasOwn(STRUCTURE_DEFINITIONS, name)
        ) {
            throw new RangeError(
                `Struttura dati non riconosciuta: ${name}`
            );
        }
    }


    /* ========================================
       INITIALIZATION
       ======================================== */

    initialize() {

        this.ensureAlive();

        if (this.initialized) {
            return;
        }

        const createdStructures = new Map();

        try {

            for (const [name, definition] of Object.entries(
                STRUCTURE_DEFINITIONS
            )) {

                const adapter = new definition.Adapter(
                    this.wasmModule
                );

                createdStructures.set(name, adapter);
            }

        } catch (error) {

            for (const adapter of createdStructures.values()) {

                try {
                    adapter.destroy();
                } catch (cleanupError) {
                    console.error(
                        "[StructureManager] Errore durante la pulizia:",
                        cleanupError
                    );
                }

            }

            throw error;
        }

        this.structures = createdStructures;

        this.activeStructure = "dynamic-array";

        this.initialized = true;
    }


    /* ========================================
       STRUCTURE SELECTION
       ======================================== */

    selectStructure(name) {

        this.ensureInitialized();

        this.validateStructureName(name);

        this.activeStructure = name;

        return this.getActiveStructure();
    }


    /* ========================================
       ACTIVE STRUCTURE
       ======================================== */

    getActiveStructure() {

        this.ensureInitialized();

        return this.structures.get(
            this.activeStructure
        );
    }


    getActiveStructureName() {

        this.ensureInitialized();

        return this.activeStructure;
    }


    /* ========================================
       STRUCTURE ACCESS
       ======================================== */

    getStructure(name) {

        this.ensureInitialized();

        this.validateStructureName(name);

        return this.structures.get(name);
    }


    /* ========================================
       AVAILABLE STRUCTURES
       ======================================== */

    getAvailableStructures() {

        this.ensureAlive();

        return Object.entries(STRUCTURE_DEFINITIONS).map(
            ([name, definition]) => ({
                name,
                label: definition.label
            })
        );
    }


    /* ========================================
       INITIALIZATION STATE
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

        for (const adapter of this.structures.values()) {

            try {
                adapter.destroy();
            } catch (error) {
                console.error(
                    "[StructureManager] Errore durante la distruzione:",
                    error
                );
            }

        }

        this.structures.clear();

        this.activeStructure = null;

        this.initialized = false;

        this.destroyed = true;

        this.wasmModule = null;
    }

}
