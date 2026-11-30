
import assert from "node:assert/strict";
import createDsvModule from "../build-wasm/dsv_engine.js";
import { StructureManager } from "../web/js/core/structure-manager.js";


const tests = [];

function test(name, callback) {
    tests.push({ name, callback });
}

let Module;
let manager;


async function runTests() {

    console.log("\n======================================");
    console.log(" STRUCTURE MANAGER TESTS");
    console.log("======================================\n");

    Module = await createDsvModule();


    /* ========================================
       CONSTRUCTOR
       ======================================== */

    test("Costruzione dello StructureManager", () => {

        manager = new StructureManager(Module);

        assert.equal(manager.isInitialized(), false);
        assert.equal(manager.destroyed, false);

    });


    test("Validazione del costruttore", () => {

        assert.throws(
            () => new StructureManager(null),
            Error
        );

    });


    /* ========================================
       AVAILABLE STRUCTURES
       ======================================== */

    test("Elenco delle strutture disponibili", () => {

        const structures = manager.getAvailableStructures();

        assert.equal(structures.length, 4);

        assert.deepEqual(
            structures.map(item => item.name),
            [
                "dynamic-array",
                "linked-list",
                "stack",
                "queue"
            ]
        );

    });


    /* ========================================
       INITIALIZATION
       ======================================== */

    test("Protezione prima dell'inizializzazione", () => {

        assert.throws(
            () => manager.getActiveStructure(),
            Error
        );

        assert.throws(
            () => manager.selectStructure("stack"),
            Error
        );

        assert.throws(
            () => manager.getStructure("queue"),
            Error
        );

    });


    test("Inizializzazione delle quattro strutture", () => {

        manager.initialize();

        assert.equal(manager.isInitialized(), true);

        assert.equal(manager.structures.size, 4);

    });


    test("Struttura iniziale DynamicArray", () => {

        assert.equal(
            manager.getActiveStructureName(),
            "dynamic-array"
        );

        assert.ok(manager.getActiveStructure());

    });


    test("Accesso ai quattro adapter", () => {

        assert.ok(manager.getStructure("dynamic-array"));
        assert.ok(manager.getStructure("linked-list"));
        assert.ok(manager.getStructure("stack"));
        assert.ok(manager.getStructure("queue"));

    });


    test("Inizializzazione ripetuta", () => {

        const originalStructures = manager.structures;

        assert.doesNotThrow(
            () => manager.initialize()
        );

        assert.equal(
            manager.structures,
            originalStructures
        );

        assert.equal(manager.structures.size, 4);

    });


    /* ========================================
       STRUCTURE SELECTION
       ======================================== */

    test("Selezione LinkedList", () => {

        const selected = manager.selectStructure("linked-list");

        assert.equal(
            manager.getActiveStructureName(),
            "linked-list"
        );

        assert.equal(
            selected,
            manager.getStructure("linked-list")
        );

    });


    test("Selezione Stack", () => {

        manager.selectStructure("stack");

        assert.equal(
            manager.getActiveStructureName(),
            "stack"
        );

    });


    test("Selezione Queue", () => {

        manager.selectStructure("queue");

        assert.equal(
            manager.getActiveStructureName(),
            "queue"
        );

    });


    test("Selezione DynamicArray", () => {

        manager.selectStructure("dynamic-array");

        assert.equal(
            manager.getActiveStructureName(),
            "dynamic-array"
        );

    });


    test("Protezione da nomi di strutture non validi", () => {

        assert.throws(
            () => manager.selectStructure("tree"),
            RangeError
        );

        assert.throws(
            () => manager.selectStructure(""),
            RangeError
        );

        assert.throws(
            () => manager.selectStructure(null),
            RangeError
        );

        assert.throws(
            () => manager.getStructure("tree"),
            RangeError
        );

    });


    /* ========================================
       DATA PRESERVATION
       ======================================== */

    test("Conservazione dei dati durante il cambio di struttura", () => {

        const array = manager.getStructure("dynamic-array");
        const list = manager.getStructure("linked-list");
        const stack = manager.getStructure("stack");
        const queue = manager.getStructure("queue");

        array.pushBack(10);
        array.pushBack(20);

        list.pushBack(30);
        list.pushBack(40);

        stack.push(50);
        stack.push(60);

        queue.enqueue(70);
        queue.enqueue(80);

        manager.selectStructure("linked-list");
        manager.selectStructure("stack");
        manager.selectStructure("queue");
        manager.selectStructure("dynamic-array");

        assert.deepEqual(array.toArray(), [10, 20]);
        assert.deepEqual(list.toArray(), [30, 40]);
        assert.deepEqual(stack.toArray(), [50, 60]);
        assert.deepEqual(queue.toArray(), [70, 80]);

    });


    /* ========================================
       INSTANCE INDEPENDENCE
       ======================================== */

    test("Indipendenza delle quattro istanze", () => {

        const array = manager.getStructure("dynamic-array");
        const list = manager.getStructure("linked-list");
        const stack = manager.getStructure("stack");
        const queue = manager.getStructure("queue");

        array.clear();

        assert.deepEqual(list.toArray(), [30, 40]);
        assert.deepEqual(stack.toArray(), [50, 60]);
        assert.deepEqual(queue.toArray(), [70, 80]);

    });


    /* ========================================
       DESTROY
       ======================================== */

    test("Distruzione dello StructureManager", () => {

        manager.destroy();

        assert.equal(manager.destroyed, true);
        assert.equal(manager.initialized, false);
        assert.equal(manager.structures.size, 0);
        assert.equal(manager.activeStructure, null);
        assert.equal(manager.wasmModule, null);

    });


    test("Distruzione idempotente", () => {

        assert.doesNotThrow(
            () => manager.destroy()
        );

        assert.equal(manager.destroyed, true);

    });


    test("Protezione dopo la distruzione", () => {

        assert.throws(
            () => manager.initialize(),
            Error
        );

        assert.throws(
            () => manager.selectStructure("stack"),
            Error
        );

        assert.throws(
            () => manager.getActiveStructure(),
            Error
        );

        assert.throws(
            () => manager.getStructure("queue"),
            Error
        );

        assert.throws(
            () => manager.getAvailableStructures(),
            Error
        );

    });


    /* ========================================
       TEST EXECUTION
       ======================================== */

    let passed = 0;
    let failed = 0;

    for (const { name, callback } of tests) {

        try {

            callback();

            console.log(`[PASS] ${name}`);

            passed++;

        } catch (error) {

            console.error(`[FAIL] ${name}`);
            console.error(error);

            failed++;

        }

    }


    /* ========================================
       CLEANUP
       ======================================== */

    if (manager && !manager.destroyed) {
        manager.destroy();
    }


    /* ========================================
       RESULTS
       ======================================== */

    console.log("\n======================================");
    console.log(" RISULTATO TEST");
    console.log("======================================");

    console.log(`Test superati: ${passed}`);
    console.log(`Test falliti:  ${failed}`);
    console.log(`Totale:        ${tests.length}`);

    console.log("======================================\n");

    if (failed > 0) {

        console.error("ALCUNI TEST NON SONO SUPERATI.");

        process.exitCode = 1;

    } else {

        console.log("TUTTI I TEST SONO SUPERATI");

    }

}


runTests().catch(error => {

    console.error("\nErrore durante l'esecuzione dei test:");
    console.error(error);

    if (manager && !manager.destroyed) {
        manager.destroy();
    }

    process.exitCode = 1;

});
