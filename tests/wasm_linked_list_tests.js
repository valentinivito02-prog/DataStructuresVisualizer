
const assert = require("node:assert/strict");

const createDsvModule = require("../build-wasm/dsv_engine.js");

// ============================================
// LINKED LIST - TEST FUNZIONALI WEBASSEMBLY
// ============================================

async function main() {

    const Module = await createDsvModule();

    console.log("\n======================================");
    console.log(" LINKED LIST - WEBASSEMBLY TESTS");
    console.log("======================================\n");

    const list = new Module.LinkedList();

    try {

        // ====================================
        // TEST 1 - COSTRUZIONE
        // ====================================

        assert.equal(list.size(), 0);
        assert.equal(list.isEmpty(), true);

        console.log("[PASS] Costruzione e stato iniziale");


        // ====================================
        // TEST 2 - PUSH BACK
        // ====================================

        list.pushBack(10);
        list.pushBack(20);
        list.pushBack(30);

        assert.equal(list.size(), 3);
        assert.equal(list.isEmpty(), false);

        console.log("[PASS] pushBack()");


        // ====================================
        // TEST 3 - PUSH FRONT
        // ====================================

        list.pushFront(5);

        assert.deepEqual(
            list.toArray(),
            [5, 10, 20, 30]
        );

        assert.equal(list.size(), 4);

        console.log("[PASS] pushFront()");


        // ====================================
        // TEST 4 - TO ARRAY
        // ====================================

        assert.deepEqual(
            list.toArray(),
            [5, 10, 20, 30]
        );

        console.log("[PASS] toArray()");


        // ====================================
        // TEST 5 - GET
        // ====================================

        assert.equal(list.get(0), 5);
        assert.equal(list.get(1), 10);
        assert.equal(list.get(2), 20);
        assert.equal(list.get(3), 30);

        console.log("[PASS] get()");


        // ====================================
        // TEST 6 - INSERT
        // ====================================

        list.insert(2, 15);

        assert.deepEqual(
            list.toArray(),
            [5, 10, 15, 20, 30]
        );

        assert.equal(list.size(), 5);

        console.log("[PASS] insert()");


        // ====================================
        // TEST 7 - POP FRONT
        // ====================================

        list.popFront();

        assert.deepEqual(
            list.toArray(),
            [10, 15, 20, 30]
        );

        assert.equal(list.size(), 4);

        console.log("[PASS] popFront()");


        // ====================================
        // TEST 8 - POP BACK
        // ====================================

        list.popBack();

        assert.deepEqual(
            list.toArray(),
            [10, 15, 20]
        );

        assert.equal(list.size(), 3);

        console.log("[PASS] popBack()");


        // ====================================
        // TEST 9 - REMOVE AT
        // ====================================

        list.removeAt(1);

        assert.deepEqual(
            list.toArray(),
            [10, 20]
        );

        assert.equal(list.size(), 2);

        console.log("[PASS] removeAt()");


        // ====================================
        // TEST 10 - REMOVE
        // ====================================

        list.remove(10);

        assert.deepEqual(
            list.toArray(),
            [20]
        );

        assert.equal(list.size(), 1);

        console.log("[PASS] remove()");


        // ====================================
        // TEST 11 - CONTAINS
        // ====================================

        assert.equal(list.contains(20), true);
        assert.equal(list.contains(99), false);

        console.log("[PASS] contains()");


        // ====================================
        // TEST 12 - FIND
        // ====================================

        assert.equal(list.find(20), 0);
        assert.equal(list.find(99), list.size());

        console.log("[PASS] find()");


        // ====================================
        // TEST 13 - SIZE ED EMPTY
        // ====================================

        assert.equal(list.size(), 1);
        assert.equal(list.isEmpty(), false);

        console.log("[PASS] size() e isEmpty()");


        // ====================================
        // TEST 14 - CLEAR
        // ====================================

        list.clear();

        assert.equal(list.size(), 0);
        assert.equal(list.isEmpty(), true);

        assert.deepEqual(
            list.toArray(),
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

        list.delete();
    }
}

main().catch((error) => {

    console.error("\n[FAIL] Test LinkedList falliti:");
    console.error(error);

    process.exitCode = 1;
});
