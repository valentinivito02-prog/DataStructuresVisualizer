
const assert = require("node:assert/strict");

const createModule = require("../build-wasm/dsv_engine.js");

async function main() {

    const Module = await createModule();

    let queue;

    let passedTests = 0;

    function test(name, callback) {

        try {

            callback();

            passedTests++;

            console.log(`[PASS] ${name}`);

        } catch (error) {

            console.error(`\n[FAIL] ${name}`);

            throw error;
        }
    }

    console.log("\n======================================");
    console.log(" QUEUE - WEBASSEMBLY TESTS");
    console.log("======================================\n");

    try {

        // ====================================
        // TEST 1 - COSTRUZIONE E STATO INIZIALE
        // ====================================

        test("Costruzione e stato iniziale", () => {

            queue = new Module.Queue();

            assert.equal(queue.size(), 0);
            assert.equal(queue.isEmpty(), true);

            assert.deepEqual(
                queue.toArray(),
                []
            );

        });

        // ====================================
        // TEST 2 - ENQUEUE
        // ====================================

        test("enqueue()", () => {

            queue.enqueue(10);

            assert.equal(queue.size(), 1);
            assert.equal(queue.isEmpty(), false);

            queue.enqueue(20);
            queue.enqueue(30);

            assert.equal(queue.size(), 3);

            assert.deepEqual(
                queue.toArray(),
                [10, 20, 30]
            );

        });

        // ====================================
        // TEST 3 - FRONT
        // ====================================

        test("front()", () => {

            assert.equal(queue.front(), 10);

            queue.enqueue(40);

            assert.equal(queue.front(), 10);
            assert.equal(queue.size(), 4);

        });

        // ====================================
        // TEST 4 - TO ARRAY
        // ====================================

        test("toArray()", () => {

            assert.deepEqual(
                queue.toArray(),
                [10, 20, 30, 40]
            );

            assert.equal(queue.front(), 10);
            assert.equal(queue.size(), 4);

        });

        // ====================================
        // TEST 5 - DEQUEUE
        // ====================================

        test("dequeue()", () => {

            queue.dequeue();

            assert.equal(queue.size(), 3);
            assert.equal(queue.front(), 20);

            assert.deepEqual(
                queue.toArray(),
                [20, 30, 40]
            );

        });

        // ====================================
        // TEST 6 - COMPORTAMENTO FIFO
        // ====================================

        test("Comportamento FIFO", () => {

            assert.equal(queue.front(), 20);

            queue.enqueue(50);

            assert.equal(queue.front(), 20);

            queue.dequeue();

            assert.equal(queue.front(), 30);

            queue.dequeue();

            assert.equal(queue.front(), 40);

        });

        // ====================================
        // TEST 7 - SIZE E EMPTY
        // ====================================

        test("size() e isEmpty()", () => {

            assert.equal(queue.size(), 2);
            assert.equal(queue.isEmpty(), false);

            queue.dequeue();
            queue.dequeue();

            assert.equal(queue.size(), 0);
            assert.equal(queue.isEmpty(), true);

        });

        // ====================================
        // TEST 8 - TO ARRAY SU QUEUE VUOTA
        // ====================================

        test("toArray() su Queue vuota", () => {

            assert.deepEqual(
                queue.toArray(),
                []
            );

        });

        // ====================================
        // TEST 9 - CLEAR
        // ====================================

        test("clear()", () => {

            queue.enqueue(100);
            queue.enqueue(200);
            queue.enqueue(300);

            queue.clear();

            assert.equal(queue.size(), 0);
            assert.equal(queue.isEmpty(), true);

            assert.deepEqual(
                queue.toArray(),
                []
            );

        });

        // ====================================
        // TEST 10 - PRESERVAZIONE DELLA QUEUE
        // ====================================

        test("toArray() preserva la Queue originale", () => {

            queue.enqueue(5);
            queue.enqueue(15);
            queue.enqueue(25);

            const originalSize = queue.size();
            const originalFront = queue.front();

            const values = queue.toArray();

            assert.deepEqual(
                values,
                [5, 15, 25]
            );

            assert.equal(queue.size(), originalSize);
            assert.equal(queue.front(), originalFront);

            assert.deepEqual(
                queue.toArray(),
                [5, 15, 25]
            );

        });

        console.log("\n======================================");
        console.log(" TUTTI I TEST SONO SUPERATI");
        console.log(` Test superati: ${passedTests}/10`);
        console.log("======================================\n");

    } finally {

        if (queue) {
            queue.delete();
        }

    }
}

main().catch((error) => {

    console.error("\n[FAIL] Test Queue falliti:");

    console.error(error);

    process.exitCode = 1;

});
