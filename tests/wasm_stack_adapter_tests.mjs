
import assert from "node:assert/strict";
import createDsvModule from "../build-wasm/dsv_engine.js";
import { StackAdapter } from "../web/js/structures/stack.js";


/* ============================================
   TEST CONFIGURATION
   ============================================ */

let passed = 0;
let failed = 0;

function test(name, callback) {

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


/* ============================================
   TEST EXECUTION
   ============================================ */

async function runTests() {

    console.log("");
    console.log("======================================");
    console.log(" STACK ADAPTER TESTS");
    console.log("======================================");
    console.log("");

    const wasmModule = await createDsvModule();

    let stack = null;

    try {

        /* ====================================
           1. CONSTRUCTION
           ==================================== */

        test("Costruzione e stato iniziale", () => {

            stack = new StackAdapter(wasmModule);

            assert.equal(stack.size(), 0);
            assert.equal(stack.isEmpty(), true);
            assert.deepEqual(stack.toArray(), []);

        });


        /* ====================================
           2. PUSH
           ==================================== */

        test("push()", () => {

            stack.push(10);

            assert.equal(stack.size(), 1);
            assert.equal(stack.isEmpty(), false);
            assert.equal(stack.top(), 10);

        });


        /* ====================================
           3. MULTIPLE PUSH
           ==================================== */

        test("Inserimento di più elementi", () => {

            stack.push(20);
            stack.push(30);
            stack.push(40);

            assert.equal(stack.size(), 4);
            assert.equal(stack.top(), 40);

        });


        /* ====================================
           4. LIFO
           ==================================== */

        test("Comportamento LIFO", () => {

            assert.equal(stack.top(), 40);

            stack.pop();
            assert.equal(stack.top(), 30);

            stack.pop();
            assert.equal(stack.top(), 20);

            stack.pop();
            assert.equal(stack.top(), 10);

        });


        /* ====================================
           5. POP
           ==================================== */

        test("pop()", () => {

            stack.pop();

            assert.equal(stack.size(), 0);
            assert.equal(stack.isEmpty(), true);

        });


        /* ====================================
           6. TO ARRAY
           ==================================== */

        test("toArray()", () => {

            stack.push(10);
            stack.push(20);
            stack.push(30);

            assert.deepEqual(
                stack.toArray(),
                [10, 20, 30]
            );

        });


        /* ====================================
           7. PRESERVE ORIGINAL STACK
           ==================================== */

        test("toArray() preserva lo Stack originale", () => {

            const originalSize = stack.size();
            const originalTop = stack.top();

            stack.toArray();

            assert.equal(stack.size(), originalSize);
            assert.equal(stack.top(), originalTop);

        });


        /* ====================================
           8. SIZE AND EMPTY
           ==================================== */

        test("size() e isEmpty()", () => {

            assert.equal(stack.size(), 3);
            assert.equal(stack.isEmpty(), false);

            stack.clear();

            assert.equal(stack.size(), 0);
            assert.equal(stack.isEmpty(), true);

        });


        /* ====================================
           9. CLEAR
           ==================================== */

        test("clear()", () => {

            stack.push(100);
            stack.push(200);
            stack.push(300);

            stack.clear();

            assert.equal(stack.size(), 0);
            assert.equal(stack.isEmpty(), true);
            assert.deepEqual(stack.toArray(), []);

        });


        /* ====================================
           10. INTEGER BOUNDARIES
           ==================================== */

        test("Valori interi a 32 bit", () => {

            stack.push(-2147483648);
            stack.push(2147483647);

            assert.deepEqual(
                stack.toArray(),
                [-2147483648, 2147483647]
            );

            stack.clear();

        });


        /* ====================================
           11. EMPTY STACK - POP
           ==================================== */

        test("Protezione da pop() su Stack vuoto", () => {

            assert.throws(
                () => stack.pop(),
                RangeError
            );

            assert.equal(stack.size(), 0);

        });


        /* ====================================
           12. EMPTY STACK - TOP
           ==================================== */

        test("Protezione da top() su Stack vuoto", () => {

            assert.throws(
                () => stack.top(),
                RangeError
            );

        });


        /* ====================================
           13. INVALID VALUES
           ==================================== */

        test("Validazione dei valori", () => {

            const invalidValues = [
                1.5,
                NaN,
                Infinity,
                -Infinity,
                "10",
                null,
                undefined,
                {},
                2147483648,
                -2147483649
            ];

            for (const value of invalidValues) {

                assert.throws(
                    () => stack.push(value),
                    TypeError
                );

            }

            assert.equal(stack.size(), 0);

        });


        /* ====================================
           14. INVALID CONSTRUCTOR
           ==================================== */

        test("Validazione del costruttore", () => {

            assert.throws(
                () => new StackAdapter(null),
                Error
            );

            assert.throws(
                () => new StackAdapter({}),
                Error
            );

        });


        /* ====================================
           15. DESTROY
           ==================================== */

        test("Distruzione dell'istanza", () => {

            stack.push(10);
            stack.destroy();

            assert.equal(stack.destroyed, true);
            assert.equal(stack.instance, null);

        });


        /* ====================================
           16. IDEMPOTENT DESTROY
           ==================================== */

        test("Distruzione idempotente", () => {

            assert.doesNotThrow(
                () => stack.destroy()
            );

        });


        /* ====================================
           17. OPERATIONS AFTER DESTROY
           ==================================== */

        test("Protezione dopo la distruzione", () => {

            assert.throws(() => stack.push(10), Error);
            assert.throws(() => stack.pop(), Error);
            assert.throws(() => stack.top(), Error);
            assert.throws(() => stack.size(), Error);
            assert.throws(() => stack.isEmpty(), Error);
            assert.throws(() => stack.toArray(), Error);
            assert.throws(() => stack.clear(), Error);

        });

    } finally {

        if (stack && !stack.destroyed) {
            stack.destroy();
        }

    }


    /* ========================================
       FINAL REPORT
       ======================================== */

    console.log("");
    console.log("======================================");
    console.log(" RISULTATO TEST");
    console.log("======================================");
    console.log(`Test superati: ${passed}`);
    console.log(`Test falliti:  ${failed}`);
    console.log(`Totale:        ${passed + failed}`);
    console.log("======================================");

    if (failed === 0) {

        console.log("");
        console.log("TUTTI I TEST SONO SUPERATI");
        console.log("");

    } else {

        console.error("");
        console.error("ALCUNI TEST NON SONO SUPERATI");
        console.error("");

        process.exitCode = 1;
    }

}


runTests().catch((error) => {

    console.error("");
    console.error("ERRORE DURANTE L'ESECUZIONE DEI TEST:");
    console.error(error);

    process.exitCode = 1;

});
