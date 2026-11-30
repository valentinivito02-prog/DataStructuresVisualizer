
import assert from "node:assert/strict";

import createDsvModule from "../build-wasm/dsv_engine.js";

import {
    DynamicArrayAdapter
} from "../web/js/structures/dynamic-array.js";


// ============================================
// DYNAMIC ARRAY ADAPTER - TEST WEBASSEMBLY
// ============================================

async function main() {

    const Module = await createDsvModule();

    console.log("\n======================================");
    console.log(" DYNAMIC ARRAY ADAPTER TESTS");
    console.log("======================================\n");

    let adapter = null;

    try {

        // ====================================
        // TEST 1 - COSTRUZIONE
        // ====================================

        adapter = new DynamicArrayAdapter(Module);

        assert.equal(adapter.size(), 0);
        assert.equal(adapter.capacity(), 4);
        assert.equal(adapter.isEmpty(), true);

        console.log("[PASS] Costruzione e stato iniziale");


        // ====================================
        // TEST 2 - CAPACITÀ INIZIALE
        // ====================================

        const customAdapter = new DynamicArrayAdapter(Module, 8);

        assert.equal(customAdapter.capacity(), 8);

        customAdapter.destroy();

        console.log("[PASS] Capacità iniziale personalizzata");


        // ====================================
        // TEST 3 - PUSH BACK
        // ====================================

        adapter.pushBack(10);
        adapter.pushBack(20);
        adapter.pushBack(30);

        assert.equal(adapter.size(), 3);
        assert.equal(adapter.isEmpty(), false);

        console.log("[PASS] pushBack()");


        // ====================================
        // TEST 4 - TO ARRAY
        // ====================================

        assert.deepEqual(
            adapter.toArray(),
            [10, 20, 30]
        );

        console.log("[PASS] toArray()");


        // ====================================
        // TEST 5 - GET
        // ====================================

        assert.equal(adapter.get(0), 10);
        assert.equal(adapter.get(1), 20);
        assert.equal(adapter.get(2), 30);

        console.log("[PASS] get()");


        // ====================================
        // TEST 6 - SET
        // ====================================

        adapter.set(1, 99);

        assert.deepEqual(
            adapter.toArray(),
            [10, 99, 30]
        );

        console.log("[PASS] set()");


        // ====================================
        // TEST 7 - INSERT
        // ====================================

        adapter.insert(1, 15);

        assert.deepEqual(
            adapter.toArray(),
            [10, 15, 99, 30]
        );

        assert.equal(adapter.size(), 4);

        console.log("[PASS] insert()");


        // ====================================
        // TEST 8 - REMOVE AT
        // ====================================

        adapter.removeAt(2);

        assert.deepEqual(
            adapter.toArray(),
            [10, 15, 30]
        );

        assert.equal(adapter.size(), 3);

        console.log("[PASS] removeAt()");


        // ====================================
        // TEST 9 - CAPACITY
        // ====================================

        assert.ok(adapter.capacity() >= adapter.size());

        console.log("[PASS] capacity()");


        // ====================================
        // TEST 10 - CLEAR
        // ====================================

        adapter.clear();

        assert.equal(adapter.size(), 0);
        assert.equal(adapter.isEmpty(), true);

        assert.deepEqual(
            adapter.toArray(),
            []
        );

        console.log("[PASS] clear()");


        // ====================================
        // TEST 11 - VALIDAZIONE INDICI
        // ====================================

        assert.throws(
            () => adapter.get(-1),
            RangeError
        );

        assert.throws(
            () => adapter.get(0),
            RangeError
        );

        assert.throws(
            () => adapter.removeAt(0),
            RangeError
        );

        assert.throws(
            () => adapter.insert(-1, 10),
            RangeError
        );

        assert.throws(
            () => adapter.insert(1, 10),
            RangeError
        );

        console.log("[PASS] Validazione degli indici");


        // ====================================
        // TEST 12 - VALIDAZIONE VALORI
        // ====================================

        assert.throws(
            () => adapter.pushBack(1.5),
            TypeError
        );

        assert.throws(
            () => adapter.pushBack(NaN),
            TypeError
        );

        assert.throws(
            () => adapter.pushBack(2147483648),
            TypeError
        );

        assert.throws(
            () => adapter.pushBack(-2147483649),
            TypeError
        );

        console.log("[PASS] Validazione dei valori");


        // ====================================
        // TEST 13 - VALIDAZIONE COSTRUTTORE
        // ====================================

        assert.throws(
            () => new DynamicArrayAdapter(null),
            Error
        );

        assert.throws(
            () => new DynamicArrayAdapter(Module, 0),
            RangeError
        );

        assert.throws(
            () => new DynamicArrayAdapter(Module, -1),
            RangeError
        );

        console.log("[PASS] Validazione del costruttore");


        // ====================================
        // TEST 14 - DISTRUZIONE
        // ====================================

        adapter.destroy();

        assert.equal(adapter.destroyed, true);
        assert.equal(adapter.instance, null);

        console.log("[PASS] Distruzione dell'istanza");


        // ====================================
        // TEST 15 - DISTRUZIONE RIPETUTA
        // ====================================

        adapter.destroy();

        assert.equal(adapter.destroyed, true);

        console.log("[PASS] Distruzione idempotente");


        // ====================================
        // TEST 16 - UTILIZZO DOPO DISTRUZIONE
        // ====================================

        assert.throws(
            () => adapter.size(),
            Error
        );

        assert.throws(
            () => adapter.pushBack(10),
            Error
        );

        console.log("[PASS] Protezione dopo la distruzione");


        // ====================================
        // RISULTATO FINALE
        // ====================================

        console.log("\n======================================");
        console.log(" TUTTI I TEST SONO SUPERATI");
        console.log("======================================");

    } finally {

        if (adapter && !adapter.destroyed) {
            adapter.destroy();
        }
    }
}


main().catch((error) => {

    console.error("\n[FAIL] Test DynamicArray Adapter falliti:");
    console.error(error);

    process.exitCode = 1;
});
