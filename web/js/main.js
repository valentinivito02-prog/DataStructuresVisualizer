/* ============================================
   DATA STRUCTURES VISUALIZER
   PUNTO DI INGRESSO DELL'APPLICAZIONE
   ============================================ */

import { Application } from "./core/application.js";
import { DashboardController } from "./dashboard/dashboard-controller.js";


/* ============================================
   ISTANZE DELL'APPLICAZIONE
   ============================================ */

const application = new Application();

let dashboardController = null;


/* ============================================
   ERRORE DI INIZIALIZZAZIONE
   ============================================ */

function displayInitializationError(error) {

    const app = document.getElementById("app");

    if (!app) {
        console.error(
            "[APP] Contenitore dell'applicazione non trovato."
        );

        return;
    }

    app.innerHTML = `
        <main class="initialization-error">
            <h1>Inizializzazione dell'applicazione non riuscita</h1>

            <p>
                Non è stato possibile inizializzare l'applicazione.
            </p>

            <pre></pre>
        </main>
    `;

    app.querySelector("pre").textContent =
        error?.message || "Errore di inizializzazione sconosciuto.";
}


/* ============================================
   INIZIALIZZAZIONE DELL'APPLICAZIONE
   ============================================ */

async function initializeApplication() {

    try {

        console.info("[APP] Avvio dell'applicazione...");


        /* ----------------------------------------
           PASSAGGIO 1: INIZIALIZZAZIONE
           ---------------------------------------- */

        await application.initialize();

        console.info("[APP] Applicazione pronta.");


        /* ----------------------------------------
           PASSAGGIO 2: STRUTTURE DISPONIBILI
           ---------------------------------------- */

        const structures =
            application.getStructureManager()
                .getAvailableStructures();

        console.info("[APP] Strutture dati disponibili:");

        for (const structure of structures) {
            console.info(`- ${structure.label}`);
        }


        /* ----------------------------------------
           PASSAGGIO 3: CREAZIONE DASHBOARD
           ---------------------------------------- */

        dashboardController = new DashboardController({
            application
        });


        /* ----------------------------------------
           PASSAGGIO 4: INIZIALIZZAZIONE DASHBOARD
           ---------------------------------------- */

        dashboardController.initialize();

        console.info("[APP] Dashboard pronta.");

        console.info(
            "[APP] Struttura attiva:",
            application.getActiveStructureName()
        );

        console.info(
            "[APP] Inizializzazione completata correttamente."
        );

    } catch (error) {

        console.error(
            "[APP] Inizializzazione dell'applicazione non riuscita:",
            error
        );


        /* ----------------------------------------
           PULIZIA DOPO UN ERRORE DI INIZIALIZZAZIONE
           ---------------------------------------- */

        if (dashboardController) {

            try {
                dashboardController.destroy();
            } catch (cleanupError) {
                console.error(
                    "[APP] Errore durante la pulizia della dashboard:",
                    cleanupError
                );
            }

            dashboardController = null;
        }

        try {
            application.destroy();
        } catch (cleanupError) {
            console.error(
                "[APP] Errore durante la pulizia dell'applicazione:",
                cleanupError
            );
        }


        /* ----------------------------------------
           VISUALIZZAZIONE DELL'ERRORE
           ---------------------------------------- */

        displayInitializationError(error);
    }
}


/* ============================================
   AVVIO DELL'APPLICAZIONE
   ============================================ */

initializeApplication();


/* ============================================
   ESPORTAZIONI
   ============================================ */

export {
    application,
    dashboardController
};