
const assert = require("node:assert/strict");

const createDsvModule = require("../build-wasm/dsv_engine.js");

// ============================================
// DYNAMIC ARRAY - TEST FUNZIONALI WEBASSEMBLY
// ============================================

async function main() {

    const Module = await createDsvModule();

    console.log("\n======================================");
    console.log(" DYNAMIC ARRAY - WEBASSEMBLY TESTS");
    console.log("======================================\n");

    const array = new Module.DynamicArray(4);

    try {

        // ====================================
        // TEST 1 - COSTRUZIONE
        // ====================================

        assert.equal(array.size(), 0);
        assert.equal(array.capacity(), 4);
        assert.equal(array.isEmpty(), true);

        console.log("[PASS] Costruzione e stato iniziale");


        // ====================================
        // TEST 2 - PUSH BACK
        // ====================================

        array.pushBack(10);
        array.pushBack(20);
        array.pushBack(30);

        assert.equal(array.size(), 3);
        assert.equal(array.isEmpty(), false);

        console.log("[PASS] pushBack()");


        // ====================================
        // TEST 3 - TO ARRAY
        // ====================================

        assert.deepEqual(
            array.toArray(),
            [10, 20, 30]
        );

        console.log("[PASS] toArray()");


        // ====================================
        // TEST 4 - GET
        // ====================================

        assert.equal(array.get(0), 10);
        assert.equal(array.get(1), 20);
        assert.equal(array.get(2), 30);

        console.log("[PASS] get()");


        // ====================================
        // TEST 5 - SET
        // ====================================

        array.set(1, 99);

        assert.deepEqual(
            array.toArray(),
            [10, 99, 30]
        );

        console.log("[PASS] set()");


        // ====================================
        // TEST 6 - INSERT
        // ====================================

        array.insert(1, 15);

        assert.deepEqual(
            array.toArray(),
            [10, 15, 99, 30]
        );

        assert.equal(array.size(), 4);

        console.log("[PASS] insert()");


        // ====================================
        // TEST 7 - REMOVE AT
        // ====================================

        array.removeAt(2);

        assert.deepEqual(
            array.toArray(),
            [10, 15, 30]
        );

        assert.equal(array.size(), 3);

        console.log("[PASS] removeAt()");


        // ====================================
        // TEST 8 - CAPACITY
        // ====================================

        assert.ok(array.capacity() >= array.size());

        console.log("[PASS] capacity()");


        // ====================================
        // TEST 9 - CLEAR
        // ====================================

        array.clear();

        assert.equal(array.size(), 0);
        assert.equal(array.isEmpty(), true);

        assert.deepEqual(
            array.toArray(),
            []
        );

        console.log("[PASS] clear()");


        // ====================================
        // RISULTATO FINALE
        // ====================================

        console.log("\n======================================");
        console.log(" TUTTI I TEST SONO SUPERATI");
        console.log("======================================");

    } finally {

        // Rilascia la memoria dell'oggetto
        // C++ gestito da Embind.

        array.delete();
    }
}

main().catch((error) => {

    console.error("\n[FAIL] Test DynamicArray falliti:");
    console.error(error);

    process.exitCode = 1;
});
