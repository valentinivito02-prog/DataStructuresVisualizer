
/**
 * WASM Loader
 *
 * Responsabilità:
 * - Inizializzare il modulo WebAssembly generato da Emscripten.
 * - Individuare correttamente il file dsv_engine.wasm.
 * - Verificare la disponibilità delle quattro strutture dati.
 * - Gestire gli errori di inizializzazione.
 */

let modulePromise = null;

/**
 * Strutture dati richieste dal frontend.
 */
const REQUIRED_STRUCTURES = [
    "DynamicArray",
    "LinkedList",
    "Stack",
    "Queue"
];

/**
 * Inizializza il modulo WebAssembly.
 *
 * @returns {Promise<Object>} Modulo Emscripten inizializzato.
 */
export async function initializeWasm() {

    // Evita inizializzazioni multiple dello stesso modulo.
    if (modulePromise) {
        return modulePromise;
    }

    modulePromise = (async () => {

        try {

            console.info("[WASM] Avvio inizializzazione...");

            // Verifica che lo script Emscripten sia stato caricato.
            if (typeof globalThis.createDsvModule !== "function") {
                throw new Error(
                    "Funzione createDsvModule non disponibile. " +
                    "Verificare il caricamento di dsv_engine.js."
                );
            }

            // Inizializza il modulo WebAssembly.
            const Module = await globalThis.createDsvModule({

                // Percorso assoluto del file WebAssembly.
                locateFile: (path) => {

                    if (path.endsWith(".wasm")) {
                        return new URL(
                            "../../../build-wasm/" + path,
                            import.meta.url
                        ).href;
                    }

                    return path;
                }
            });

            // Verifica la disponibilità delle strutture dati.
            for (const structure of REQUIRED_STRUCTURES) {

                if (typeof Module[structure] !== "function") {
                    throw new Error(
                        `Struttura dati ${structure} non disponibile nel modulo WASM.`
                    );
                }

                console.info(`[WASM] ${structure}: disponibile`);
            }

            console.info("[WASM] Modulo inizializzato correttamente.");

            return Module;

        } catch (error) {

            console.error(
                "[WASM] Errore durante l'inizializzazione:",
                error
            );

            // Consente un nuovo tentativo dopo un errore.
            modulePromise = null;

            throw error;
        }

    })();

    return modulePromise;
}
