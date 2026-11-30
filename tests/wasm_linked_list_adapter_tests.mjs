
import assert from "node:assert/strict";

import createDsvModule from "../build-wasm/dsv_engine.js";

import {
    LinkedListAdapter
} from "../web/js/structures/linked-list.js";


// ============================================
// LINKED LIST ADAPTER - TEST WEBASSEMBLY
// ============================================

async function main() {

    const Module = await createDsvModule();

    console.log("\n======================================");
    console.log(" LINKED LIST ADAPTER TESTS");
    console.log("======================================\n");

    let list = null;

    try {

        // ====================================
        // TEST 1 - COSTRUZIONE
        // ====================================

        list = new LinkedListAdapter(Module);

        assert.equal(list.size(), 0);
        assert.equal(list.isEmpty(), true);
        assert.deepEqual(list.toArray(), []);

        console.log("[PASS] Costruzione e stato iniziale");


        // ====================================
        // TEST 2 - PUSH BACK
        // ====================================

        list.pushBack(10);
        list.pushBack(20);
        list.pushBack(30);

        assert.deepEqual(
            list.toArray(),
            [10, 20, 30]
        );

        console.log("[PASS] pushBack()");


        // ====================================
        // TEST 3 - PUSH FRONT
        // ====================================

        list.pushFront(5);

        assert.deepEqual(
            list.toArray(),
            [5, 10, 20, 30]
        );

        console.log("[PASS] pushFront()");


        // ====================================
        // TEST 4 - INSERT
        // ====================================

        list.insert(2, 15);

        assert.deepEqual(
            list.toArray(),
            [5, 10, 15, 20, 30]
        );

        console.log("[PASS] insert()");


        // ====================================
        // TEST 5 - GET
        // ====================================

        assert.equal(list.get(0), 5);
        assert.equal(list.get(2), 15);
        assert.equal(list.get(4), 30);

        console.log("[PASS] get()");


        // ====================================
        // TEST 6 - REMOVE AT
        // ====================================

        list.removeAt(2);

        assert.deepEqual(
            list.toArray(),
            [5, 10, 20, 30]
        );

        console.log("[PASS] removeAt()");


        // ====================================
        // TEST 7 - REMOVE
        // ====================================

        assert.equal(list.remove(20), true);

        assert.deepEqual(
            list.toArray(),
            [5, 10, 30]
        );

        assert.equal(list.remove(99), false);

        console.log("[PASS] remove()");


        // ====================================
        // TEST 8 - POP FRONT
        // ====================================

        list.popFront();

        assert.deepEqual(
            list.toArray(),
            [10, 30]
        );

        console.log("[PASS] popFront()");


        // ====================================
        // TEST 9 - POP BACK
        // ====================================

        list.popBack();

        assert.deepEqual(
            list.toArray(),
            [10]
        );

        console.log("[PASS] popBack()");


        // ====================================
        // TEST 10 - CONTAINS
        // ====================================

        assert.equal(list.contains(10), true);
        assert.equal(list.contains(99), false);

        console.log("[PASS] contains()");


        // ====================================
        // TEST 11 - FIND
        // ====================================

        assert.equal(list.find(10), 0);

        assert.equal(
            list.find(99),
            list.size()
        );

        console.log("[PASS] find()");


        // ====================================
        // TEST 12 - SIZE E EMPTY
        // ====================================

        assert.equal(list.size(), 1);
        assert.equal(list.isEmpty(), false);

        console.log("[PASS] size() e isEmpty()");


        // ====================================
        // TEST 13 - CLEAR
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
        // TEST 14 - VALIDAZIONE INDICI
        // ====================================

        assert.throws(
            () => list.get(-1),
            RangeError
        );

        assert.throws(
            () => list.get(0),
            RangeError
        );

        assert.throws(
            () => list.removeAt(0),
            RangeError
        );

        assert.throws(
            () => list.insert(-1, 10),
            RangeError
        );

        assert.throws(
            () => list.insert(1, 10),
            RangeError
        );

        console.log("[PASS] Validazione degli indici");


        // ====================================
        // TEST 15 - RIMOZIONE DA LISTA VUOTA
        // ====================================

        assert.throws(
            () => list.popFront(),
            RangeError
        );

        assert.throws(
            () => list.popBack(),
            RangeError
        );

        console.log("[PASS] Protezione da rimozioni su lista vuota");


        // ====================================
        // TEST 16 - VALIDAZIONE VALORI
        // ====================================

        assert.throws(
            () => list.pushBack(1.5),
            TypeError
        );

        assert.throws(
            () => list.pushFront(NaN),
            TypeError
        );

        assert.throws(
            () => list.insert(0, 2147483648),
            TypeError
        );

        assert.throws(
            () => list.remove(2147483649),
            TypeError
        );

        console.log("[PASS] Validazione dei valori");


        // ====================================
        // TEST 17 - DISTRUZIONE
        // ====================================

        list.destroy();

        assert.equal(list.destroyed, true);
        assert.equal(list.instance, null);

        console.log("[PASS] Distruzione dell'istanza");


        // ====================================
        // TEST 18 - DISTRUZIONE RIPETUTA
        // ====================================

        list.destroy();

        assert.equal(list.destroyed, true);

        console.log("[PASS] Distruzione idempotente");


        // ====================================
        // TEST 19 - UTILIZZO DOPO DISTRUZIONE
        // ====================================

        assert.throws(
            () => list.size(),
            Error
        );

        assert.throws(
            () => list.pushBack(10),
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

        if (list && !list.destroyed) {
            list.destroy();
        }
    }
}


main().catch((error) => {

    console.error("\n[FAIL] Test LinkedList Adapter falliti:");
    console.error(error);

    process.exitCode = 1;
});
