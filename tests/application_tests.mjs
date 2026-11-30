
/* ============================================
   DATA STRUCTURES VISUALIZER
   APPLICATION TESTS
   ============================================ */

import test from "node:test";
import assert from "node:assert/strict";

import { Application } from "../web/js/core/application.js";


/* ============================================
   MOCK: DYNAMIC ARRAY
   ============================================ */

class MockDynamicArray {

    constructor(initialCapacity = 4) {
        this.values = [];
        this.currentCapacity = initialCapacity;
        this.deleted = false;
    }

    pushBack(value) {
        if (this.values.length >= this.currentCapacity) {
            this.currentCapacity *= 2;
        }
        this.values.push(value);
    }

    insert(index, value) {
        this.values.splice(index, 0, value);

        if (this.values.length > this.currentCapacity) {
            this.currentCapacity *= 2;
        }
    }

    removeAt(index) {
        return this.values.splice(index, 1)[0];
    }

    get(index) {
        return this.values[index];
    }

    set(index, value) {
        this.values[index] = value;
    }

    size() {
        return this.values.length;
    }

    capacity() {
        return this.currentCapacity;
    }

    isEmpty() {
        return this.values.length === 0;
    }

    clear() {
        this.values = [];
    }

    toArray() {
        return [...this.values];
    }

    delete() {
        this.deleted = true;
    }
}


/* ============================================
   MOCK: LINKED LIST
   ============================================ */

class MockLinkedList {

    constructor() {
        this.values = [];
        this.deleted = false;
    }

    pushFront(value) {
        this.values.unshift(value);
    }

    pushBack(value) {
        this.values.push(value);
    }

    insert(index, value) {
        this.values.splice(index, 0, value);
    }

    popFront() {
        return this.values.shift();
    }

    popBack() {
        return this.values.pop();
    }

    removeAt(index) {
        return this.values.splice(index, 1)[0];
    }

    remove(value) {
        const index = this.values.indexOf(value);

        if (index === -1) {
            return false;
        }

        this.values.splice(index, 1);

        return true;
    }

    contains(value) {
        return this.values.includes(value);
    }

    find(value) {
        const index = this.values.indexOf(value);

        return index === -1 ? this.values.length : index;
    }

    get(index) {
        return this.values[index];
    }

    size() {
        return this.values.length;
    }

    isEmpty() {
        return this.values.length === 0;
    }

    clear() {
        this.values = [];
    }

    toArray() {
        return [...this.values];
    }

    delete() {
        this.deleted = true;
    }
}


/* ============================================
   MOCK: STACK
   ============================================ */

class MockStack {

    constructor() {
        this.values = [];
        this.deleted = false;
    }

    push(value) {
        this.values.push(value);
    }

    pop() {
        return this.values.pop();
    }

    top() {
        return this.values[this.values.length - 1];
    }

    size() {
        return this.values.length;
    }

    isEmpty() {
        return this.values.length === 0;
    }

    clear() {
        this.values = [];
    }

    toArray() {
        return [...this.values];
    }

    delete() {
        this.deleted = true;
    }
}


/* ============================================
   MOCK: QUEUE
   ============================================ */

class MockQueue {

    constructor() {
        this.values = [];
        this.deleted = false;
    }

    enqueue(value) {
        this.values.push(value);
    }

    dequeue() {
        return this.values.shift();
    }

    front() {
        return this.values[0];
    }

    size() {
        return this.values.length;
    }

    isEmpty() {
        return this.values.length === 0;
    }

    clear() {
        this.values = [];
    }

    toArray() {
        return [...this.values];
    }

    delete() {
        this.deleted = true;
    }
}


/* ============================================
   MOCK WASM MODULE
   ============================================ */

function createMockWasmModule() {

    return {
        DynamicArray: MockDynamicArray,
        LinkedList: MockLinkedList,
        Stack: MockStack,
        Queue: MockQueue
    };
}


/* ============================================
   ASYNC HELPERS
   ============================================ */

function createDeferred() {

    let resolve;
    let reject;

    const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
    });

    return {
        promise,
        resolve,
        reject
    };
}


/* ============================================
   TEST 1: CONSTRUCTION AND INITIAL STATE
   ============================================ */

test("Costruzione e stato iniziale", () => {

    const app = new Application();

    assert.equal(app.isInitialized(), false);

    assert.equal(app.wasmModule, null);

    assert.equal(app.structureManager, null);

    assert.equal(app.initializingPromise, null);

    assert.equal(app.destroyed, false);

    assert.throws(
        () => app.getStructureManager(),
        /non è stata inizializzata/
    );

    app.destroy();

    assert.equal(app.destroyed, true);
});


/* ============================================
   TEST 2: APPLICATION INITIALIZATION
   ============================================ */

test("Inizializzazione e creazione dello StructureManager", async () => {

    const wasmModule = createMockWasmModule();

    let initializationCount = 0;

    const app = new Application({
        wasmInitializer: async () => {
            initializationCount++;
            return wasmModule;
        }
    });

    const result = await app.initialize();

    assert.equal(result, app);

    assert.equal(initializationCount, 1);

    assert.equal(app.isInitialized(), true);

    assert.equal(app.wasmModule, wasmModule);

    assert.ok(app.structureManager);

    assert.equal(
        app.structureManager.isInitialized(),
        true
    );

    assert.equal(
        app.getActiveStructureName(),
        "dynamic-array"
    );

    app.destroy();
});


/* ============================================
   TEST 3: ACCESS TO FOUR STRUCTURES
   ============================================ */

test("Accesso alle quattro strutture dati", async () => {

    const app = new Application({
        wasmInitializer: async () => createMockWasmModule()
    });

    await app.initialize();

    const manager = app.getStructureManager();

    const availableStructures = manager.getAvailableStructures();

    assert.deepEqual(
        availableStructures.map(item => item.name),
        [
            "dynamic-array",
            "linked-list",
            "stack",
            "queue"
        ]
    );

    assert.ok(manager.getStructure("dynamic-array"));

    assert.ok(manager.getStructure("linked-list"));

    assert.ok(manager.getStructure("stack"));

    assert.ok(manager.getStructure("queue"));

    app.destroy();
});


/* ============================================
   TEST 4: STRUCTURE SELECTION
   ============================================ */

test("Selezione e cambio della struttura attiva", async () => {

    const app = new Application({
        wasmInitializer: async () => createMockWasmModule()
    });

    await app.initialize();

    assert.equal(
        app.getActiveStructureName(),
        "dynamic-array"
    );

    app.selectStructure("linked-list");

    assert.equal(
        app.getActiveStructureName(),
        "linked-list"
    );

    app.selectStructure("stack");

    assert.equal(
        app.getActiveStructureName(),
        "stack"
    );

    app.selectStructure("queue");

    assert.equal(
        app.getActiveStructureName(),
        "queue"
    );

    app.selectStructure("dynamic-array");

    assert.equal(
        app.getActiveStructureName(),
        "dynamic-array"
    );

    assert.throws(
        () => app.selectStructure("invalid-structure"),
        /non riconosciuta/
    );

    app.destroy();
});


/* ============================================
   TEST 5: DATA PRESERVATION
   ============================================ */

test("Conservazione dei dati durante il cambio di struttura", async () => {

    const app = new Application({
        wasmInitializer: async () => createMockWasmModule()
    });

    await app.initialize();

    const array = app.getActiveStructure();

    array.pushBack(10);
    array.pushBack(20);
    array.pushBack(30);

    app.selectStructure("linked-list");

    const linkedList = app.getActiveStructure();

    linkedList.pushBack(100);
    linkedList.pushBack(200);

    app.selectStructure("stack");

    const stack = app.getActiveStructure();

    stack.push(5);
    stack.push(15);

    app.selectStructure("queue");

    const queue = app.getActiveStructure();

    queue.enqueue(7);
    queue.enqueue(14);

    // Ritorno alle strutture precedenti.
    app.selectStructure("dynamic-array");

    assert.deepEqual(
        app.getActiveStructure().toArray(),
        [10, 20, 30]
    );

    app.selectStructure("linked-list");

    assert.deepEqual(
        app.getActiveStructure().toArray(),
        [100, 200]
    );

    app.selectStructure("stack");

    assert.deepEqual(
        app.getActiveStructure().toArray(),
        [5, 15]
    );

    app.selectStructure("queue");

    assert.deepEqual(
        app.getActiveStructure().toArray(),
        [7, 14]
    );

    app.destroy();
});


/* ============================================
   TEST 6: REPEATED AND CONCURRENT INITIALIZATION
   ============================================ */

test("Inizializzazioni ripetute e concorrenti", async () => {

    const wasmModule = createMockWasmModule();

    const deferred = createDeferred();

    let initializationCount = 0;

    const app = new Application({
        wasmInitializer: () => {
            initializationCount++;
            return deferred.promise;
        }
    });

    const firstInitialization = app.initialize();

    const secondInitialization = app.initialize();

    const thirdInitialization = app.initialize();

    // Le richieste concorrenti condividono la stessa Promise.
    assert.equal(
        firstInitialization,
        secondInitialization
    );

    assert.equal(
        firstInitialization,
        thirdInitialization
    );

    assert.equal(initializationCount, 1);

    deferred.resolve(wasmModule);

    await Promise.all([
        firstInitialization,
        secondInitialization,
        thirdInitialization
    ]);

    assert.equal(app.isInitialized(), true);

    // Una nuova inizializzazione non ricarica WASM.
    await app.initialize();

    assert.equal(initializationCount, 1);

    app.destroy();
});


/* ============================================
   TEST 7: ERROR HANDLING
   ============================================ */

test("Gestione degli errori durante l'inizializzazione", async () => {

    const initializationError = new Error(
        "Errore simulato durante il caricamento WASM."
    );

    let attempts = 0;

    const app = new Application({
        wasmInitializer: async () => {

            attempts++;

            if (attempts === 1) {
                throw initializationError;
            }

            return createMockWasmModule();
        }
    });

    await assert.rejects(
        app.initialize(),
        error => error === initializationError
    );

    assert.equal(app.isInitialized(), false);

    assert.equal(app.wasmModule, null);

    assert.equal(app.structureManager, null);

    // Dopo un errore è possibile riprovare.
    await app.initialize();

    assert.equal(attempts, 2);

    assert.equal(app.isInitialized(), true);

    app.destroy();


    // Verifica di un modulo WASM non valido.
    const invalidApp = new Application({
        wasmInitializer: async () => ({})
    });

    await assert.rejects(
        invalidApp.initialize(),
        /DynamicArray/
    );

    assert.equal(
        invalidApp.isInitialized(),
        false
    );

    assert.equal(
        invalidApp.structureManager,
        null
    );

    invalidApp.destroy();
});


/* ============================================
   TEST 8: DESTRUCTION AND RESOURCE RELEASE
   ============================================ */

test("Distruzione e rilascio delle risorse", async () => {

    const app = new Application({
        wasmInitializer: async () => createMockWasmModule()
    });

    await app.initialize();

    const manager = app.getStructureManager();

    const adapters = [
        manager.getStructure("dynamic-array"),
        manager.getStructure("linked-list"),
        manager.getStructure("stack"),
        manager.getStructure("queue")
    ];

    app.destroy();

    assert.equal(app.destroyed, true);

    assert.equal(app.isInitialized(), false);

    assert.equal(app.wasmModule, null);

    assert.equal(app.structureManager, null);

    for (const adapter of adapters) {
        assert.equal(adapter.destroyed, true);
    }

    // La distruzione ripetuta non deve generare errori.
    assert.doesNotThrow(() => app.destroy());

    assert.throws(
        () => app.getStructureManager(),
        /distrutta/
    );

    assert.throws(
        () => app.selectStructure("stack"),
        /distrutta/
    );

    assert.throws(
        () => app.initialize(),
        /distrutta/
    );
});


/* ============================================
   TEST 9: DESTRUCTION DURING INITIALIZATION
   ============================================ */

test("Distruzione durante un'inizializzazione in corso", async () => {

    const deferred = createDeferred();

    const app = new Application({
        wasmInitializer: () => deferred.promise
    });

    const initialization = app.initialize();

    assert.equal(app.destroyed, false);

    app.destroy();

    assert.equal(app.destroyed, true);

    deferred.resolve(createMockWasmModule());

    await assert.rejects(
        initialization,
        /distrutta/
    );

    assert.equal(app.isInitialized(), false);

    assert.equal(app.structureManager, null);

    assert.equal(app.wasmModule, null);
});
