
const createModule = require("../build-wasm/dsv_engine.js");

async function main() {

    const Module = await createModule();

    console.log("Modulo WebAssembly caricato correttamente.");

    const structures = [
        "DynamicArray",
        "LinkedList",
        "Stack",
        "Queue"
    ];

    for (const name of structures) {

        if (typeof Module[name] !== "function") {
            throw new Error(`Classe ${name} non disponibile.`);
        }

        console.log(`${name}: disponibile`);
    }

    console.log("\nVerifica completata.");
}

main().catch((error) => {
    console.error("Errore durante il test WebAssembly:");
    console.error(error);
    process.exitCode = 1;
});
