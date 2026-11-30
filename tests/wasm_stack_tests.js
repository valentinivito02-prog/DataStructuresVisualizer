
const assert = require("node:assert/strict");

const createModule = require("../build-wasm/dsv_engine.js");

async function main() {

    const Module = await createModule();

    let stack;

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
    console.log(" STACK - WEBASSEMBLY TESTS");
    console.log("======================================\n");

    try {

        // ====================================
        // TEST 1 - COSTRUZIONE E STATO INIZIALE
        // ====================================

        test("Costruzione e stato iniziale", () => {

            stack = new Module.Stack();

            assert.equal(stack.size(), 0);
            assert.equal(stack.isEmpty(), true);
            assert.deepEqual(stack.toArray(), []);

        });

        // ====================================
        // TEST 2 - PUSH
        // ====================================

        test("push()", () => {

            stack.push(10);

            assert.equal(stack.size(), 1);
            assert.equal(stack.isEmpty(), false);

            stack.push(20);
            stack.push(30);

            assert.equal(stack.size(), 3);

            assert.deepEqual(
                stack.toArray(),
                [10, 20, 30]
            );

        });

        // ====================================
        // TEST 3 - TOP
        // ====================================

        test("top()", () => {

            assert.equal(stack.top(), 30);

            stack.push(40);

            assert.equal(stack.top(), 40);

            assert.equal(stack.size(), 4);

        });

        // ====================================
        // TEST 4 - TO ARRAY
        // ====================================

        test("toArray()", () => {

            assert.deepEqual(
                stack.toArray(),
                [10, 20, 30, 40]
            );

            assert.equal(stack.size(), 4);

            assert.equal(stack.top(), 40);

        });

        // ====================================
        // TEST 5 - POP
        // ====================================

        test("pop()", () => {

            stack.pop();

            assert.equal(stack.size(), 3);

            assert.deepEqual(
                stack.toArray(),
                [10, 20, 30]
            );

            assert.equal(stack.top(), 30);

            stack.pop();

            assert.equal(stack.top(), 20);

        });

        // ====================================
        // TEST 6 - COMPORTAMENTO LIFO
        // ====================================

        test("Comportamento LIFO", () => {

            assert.equal(stack.top(), 20);

            stack.push(50);

            assert.equal(stack.top(), 50);

            stack.pop();

            assert.equal(stack.top(), 20);

            stack.pop();

            assert.equal(stack.top(), 10);

        });

        // ====================================
        // TEST 7 - SIZE E EMPTY
        // ====================================

        test("size() e isEmpty()", () => {

            assert.equal(stack.size(), 1);
            assert.equal(stack.isEmpty(), false);

            stack.pop();

            assert.equal(stack.size(), 0);
            assert.equal(stack.isEmpty(), true);

        });

        // ====================================
        // TEST 8 - TO ARRAY SU STACK VUOTO
        // ====================================

        test("toArray() su Stack vuoto", () => {

            assert.deepEqual(
                stack.toArray(),
                []
            );

        });

        // ====================================
        // TEST 9 - CLEAR
        // ====================================

        test("clear()", () => {

            stack.push(100);
            stack.push(200);
            stack.push(300);

            stack.clear();

            assert.equal(stack.size(), 0);
            assert.equal(stack.isEmpty(), true);

            assert.deepEqual(
                stack.toArray(),
                []
            );

        });

        console.log("\n======================================");
        console.log(" TUTTI I TEST SONO SUPERATI");
        console.log(` Test superati: ${passedTests}/9`);
        console.log("======================================\n");

    } finally {

        if (stack) {
            stack.delete();
        }

    }
}

main().catch((error) => {

    console.error("\n[FAIL] Test Stack falliti:");

    console.error(error);

    process.exitCode = 1;

});
