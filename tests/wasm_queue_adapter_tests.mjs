
import assert from "node:assert/strict";
import createDsvModule from "../build-wasm/dsv_engine.js";
import { QueueAdapter } from "../web/js/structures/queue.js";


const tests = [];

function test(name, callback) {
    tests.push({ name, callback });
}

let Module;
let queue;


async function runTests() {

    console.log("\n======================================");
    console.log(" QUEUE ADAPTER TESTS");
    console.log("======================================\n");

    Module = await createDsvModule();


    /* ========================================
       CONSTRUCTION
       ======================================== */

    test("Costruzione e stato iniziale", () => {

        queue = new QueueAdapter(Module);

        assert.equal(queue.size(), 0);
        assert.equal(queue.isEmpty(), true);
        assert.deepEqual(queue.toArray(), []);

    });


    /* ========================================
       ENQUEUE
       ======================================== */

    test("enqueue()", () => {

        queue.enqueue(10);

        assert.equal(queue.size(), 1);
        assert.equal(queue.front(), 10);

    });


    test("Inserimento di più elementi", () => {

        queue.enqueue(20);
        queue.enqueue(30);
        queue.enqueue(40);

        assert.deepEqual(
            queue.toArray(),
            [10, 20, 30, 40]
        );

        assert.equal(queue.size(), 4);

    });


    /* ========================================
       FIFO BEHAVIOR
       ======================================== */

    test("Comportamento FIFO", () => {

        assert.equal(queue.front(), 10);

        queue.dequeue();

        assert.equal(queue.front(), 20);

        queue.dequeue();

        assert.equal(queue.front(), 30);

        assert.deepEqual(
            queue.toArray(),
            [30, 40]
        );

    });


    /* ========================================
       DEQUEUE
       ======================================== */

    test("dequeue()", () => {

        queue.dequeue();

        assert.equal(queue.front(), 40);
        assert.equal(queue.size(), 1);

        queue.dequeue();

        assert.equal(queue.isEmpty(), true);

    });


    /* ========================================
       FRONT
       ======================================== */

    test("front()", () => {

        queue.enqueue(100);
        queue.enqueue(200);

        assert.equal(queue.front(), 100);

        queue.dequeue();

        assert.equal(queue.front(), 200);

    });


    /* ========================================
       ARRAY CONVERSION
       ======================================== */

    test("toArray()", () => {

        assert.deepEqual(
            queue.toArray(),
            [200]
        );

    });


    test("toArray() preserva la Queue originale", () => {

        const before = queue.toArray();

        const result = queue.toArray();

        assert.deepEqual(result, before);
        assert.deepEqual(queue.toArray(), before);

    });


    /* ========================================
       SIZE AND EMPTY
       ======================================== */

    test("size() e isEmpty()", () => {

        assert.equal(queue.size(), 1);
        assert.equal(queue.isEmpty(), false);

        queue.enqueue(300);

        assert.equal(queue.size(), 2);

        queue.dequeue();
        queue.dequeue();

        assert.equal(queue.size(), 0);
        assert.equal(queue.isEmpty(), true);

    });


    /* ========================================
       CLEAR
       ======================================== */

    test("clear()", () => {

        queue.enqueue(10);
        queue.enqueue(20);
        queue.enqueue(30);

        queue.clear();

        assert.equal(queue.size(), 0);
        assert.equal(queue.isEmpty(), true);

        assert.deepEqual(queue.toArray(), []);

    });


    /* ========================================
       INTEGER VALIDATION
       ======================================== */

    test("Valori interi a 32 bit", () => {

        queue.enqueue(-2147483648);
        queue.enqueue(2147483647);

        assert.deepEqual(
            queue.toArray(),
            [-2147483648, 2147483647]
        );

        queue.clear();

    });


    /* ========================================
       EMPTY QUEUE PROTECTION
       ======================================== */

    test("Protezione da dequeue() su Queue vuota", () => {

        assert.throws(
            () => queue.dequeue(),
            RangeError
        );

        assert.equal(queue.isEmpty(), true);

    });


    test("Protezione da front() su Queue vuota", () => {

        assert.throws(
            () => queue.front(),
            RangeError
        );

    });


    /* ========================================
       VALUE VALIDATION
       ======================================== */

    test("Validazione dei valori", () => {

        assert.throws(
            () => queue.enqueue(1.5),
            TypeError
        );

        assert.throws(
            () => queue.enqueue("10"),
            TypeError
        );

        assert.throws(
            () => queue.enqueue(NaN),
            TypeError
        );

        assert.throws(
            () => queue.enqueue(Infinity),
            TypeError
        );

        assert.throws(
            () => queue.enqueue(2147483648),
            TypeError
        );

        assert.throws(
            () => queue.enqueue(-2147483649),
            TypeError
        );

        assert.equal(queue.size(), 0);

    });


    /* ========================================
       CONSTRUCTOR VALIDATION
       ======================================== */

    test("Validazione del costruttore", () => {

        assert.throws(
            () => new QueueAdapter(null),
            Error
        );

        assert.throws(
            () => new QueueAdapter({}),
            Error
        );

    });


    /* ========================================
       DESTROY
       ======================================== */

    test("Distruzione dell'istanza", () => {

        queue.enqueue(50);

        queue.destroy();

        assert.equal(queue.destroyed, true);
        assert.equal(queue.instance, null);

    });


    test("Distruzione idempotente", () => {

        assert.doesNotThrow(
            () => queue.destroy()
        );

        assert.equal(queue.destroyed, true);

    });


    test("Protezione dopo la distruzione", () => {

        assert.throws(
            () => queue.enqueue(10),
            Error
        );

        assert.throws(
            () => queue.dequeue(),
            Error
        );

        assert.throws(
            () => queue.front(),
            Error
        );

        assert.throws(
            () => queue.size(),
            Error
        );

        assert.throws(
            () => queue.isEmpty(),
            Error
        );

        assert.throws(
            () => queue.toArray(),
            Error
        );

        assert.throws(
            () => queue.clear(),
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

    if (queue && !queue.destroyed) {
        queue.destroy();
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

    if (queue && !queue.destroyed) {
        queue.destroy();
    }

    process.exitCode = 1;

});
