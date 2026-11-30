
import test from "node:test";
import assert from "node:assert/strict";

import {
    AnimationManager,
    AnimationCancelledError
} from "../web/js/core/animation-manager.js";


/* ============================================
   HELPERS
   ============================================ */

function delay(milliseconds = 10) {
    return new Promise(resolve => {
        setTimeout(resolve, milliseconds);
    });
}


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
   CONSTRUCTION AND CONFIGURATION
   ============================================ */

test("Costruzione e configurazione iniziale", () => {

    const manager = new AnimationManager();

    assert.equal(manager.getSpeed(), 1);
    assert.equal(manager.getDefaultDuration(), 300);
    assert.equal(manager.getActiveAnimationCount(), 0);
    assert.equal(manager.isAnimating(), false);

    manager.destroy();
});


test("Configurazione personalizzata", () => {

    const manager = new AnimationManager({
        speed: 2,
        defaultDuration: 500
    });

    assert.equal(manager.getSpeed(), 2);
    assert.equal(manager.getDefaultDuration(), 500);
    assert.equal(manager.getScaledDuration(), 250);

    manager.destroy();
});


test("Rifiuto di velocità non valide", () => {

    assert.throws(
        () => new AnimationManager({ speed: 0 }),
        RangeError
    );

    assert.throws(
        () => new AnimationManager({ speed: -1 }),
        RangeError
    );

    assert.throws(
        () => new AnimationManager({ speed: NaN }),
        RangeError
    );

    assert.throws(
        () => new AnimationManager({ speed: Infinity }),
        RangeError
    );
});


test("Rifiuto di durate non valide", () => {

    assert.throws(
        () => new AnimationManager({ defaultDuration: -1 }),
        RangeError
    );

    assert.throws(
        () => new AnimationManager({ defaultDuration: NaN }),
        RangeError
    );

    assert.throws(
        () => new AnimationManager({ defaultDuration: Infinity }),
        RangeError
    );
});


test("Modifica della velocità", () => {

    const manager = new AnimationManager();

    manager.setSpeed(2);

    assert.equal(manager.getSpeed(), 2);
    assert.equal(manager.getScaledDuration(200), 100);

    assert.throws(
        () => manager.setSpeed(0),
        RangeError
    );

    manager.destroy();
});


test("Modifica della durata predefinita", () => {

    const manager = new AnimationManager();

    manager.setDefaultDuration(600);

    assert.equal(manager.getDefaultDuration(), 600);
    assert.equal(manager.getScaledDuration(), 600);

    assert.throws(
        () => manager.setDefaultDuration(-10),
        RangeError
    );

    manager.destroy();
});


/* ============================================
   ANIMATION EXECUTION
   ============================================ */

test("Esecuzione di una callback", async () => {

    const manager = new AnimationManager({
        defaultDuration: 0
    });

    let executed = false;

    const promise = manager.play(() => {
        executed = true;
        return "completed";
    });

    const result = await promise;

    assert.equal(executed, true);
    assert.equal(result, "completed");
    assert.equal(manager.isAnimating(), false);

    manager.destroy();
});


test("La callback riceve un AbortSignal", async () => {

    const manager = new AnimationManager({
        defaultDuration: 0
    });

    let receivedSignal = null;

    await manager.play(signal => {
        receivedSignal = signal;
    });

    assert.ok(receivedSignal instanceof AbortSignal);
    assert.equal(receivedSignal.aborted, false);

    manager.destroy();
});


test("La Promise espone un identificativo univoco", async () => {

    const manager = new AnimationManager({
        defaultDuration: 0
    });

    const first = manager.play(() => "first");
    const second = manager.play(() => "second");

    assert.equal(typeof first.animationId, "number");
    assert.equal(typeof second.animationId, "number");
    assert.notEqual(first.animationId, second.animationId);

    await Promise.all([first, second]);

    manager.destroy();
});


test("Gestione degli errori della callback", async () => {

    const manager = new AnimationManager({
        defaultDuration: 0
    });

    const expectedError = new Error("Errore di test");

    await assert.rejects(
        manager.play(() => {
            throw expectedError;
        }),
        error => error === expectedError
    );

    assert.equal(manager.getActiveAnimationCount(), 0);

    manager.destroy();
});


test("Rifiuto di callback non valide", () => {

    const manager = new AnimationManager();

    assert.throws(
        () => manager.play(null),
        TypeError
    );

    assert.throws(
        () => manager.play("not a function"),
        TypeError
    );

    manager.destroy();
});


test("Attesa tramite wait()", async () => {

    const manager = new AnimationManager({
        defaultDuration: 0
    });

    const result = await manager.wait();

    assert.equal(result, undefined);
    assert.equal(manager.isAnimating(), false);

    manager.destroy();
});


test("Metodi highlight, insert e remove", async () => {

    const manager = new AnimationManager({
        defaultDuration: 0
    });

    const results = await Promise.all([
        manager.highlight(() => "highlight"),
        manager.insert(() => "insert"),
        manager.remove(() => "remove")
    ]);

    assert.deepEqual(results, [
        "highlight",
        "insert",
        "remove"
    ]);

    manager.destroy();
});


/* ============================================
   CANCELLATION
   ============================================ */

test("Cancellazione prima dell'esecuzione", async () => {

    const manager = new AnimationManager({
        defaultDuration: 1000
    });

    let executed = false;

    const promise = manager.play(() => {
        executed = true;
    });

    const cancelled = manager.cancel(promise.animationId);

    assert.equal(cancelled, true);

    await assert.rejects(
        promise,
        AnimationCancelledError
    );

    assert.equal(executed, false);
    assert.equal(manager.getActiveAnimationCount(), 0);

    manager.destroy();
});


test("Cancellazione durante una callback asincrona", async () => {

    const manager = new AnimationManager({
        defaultDuration: 0
    });

    const deferred = createDeferred();

    let receivedSignal = null;

    const promise = manager.play(signal => {

        receivedSignal = signal;

        return deferred.promise;
    });

    // Attende l'avvio della callback.
    await delay();

    assert.ok(receivedSignal);
    assert.equal(receivedSignal.aborted, false);

    const cancelled = manager.cancel(promise.animationId);

    assert.equal(cancelled, true);
    assert.equal(receivedSignal.aborted, true);

    await assert.rejects(
        promise,
        AnimationCancelledError
    );

    assert.equal(manager.getActiveAnimationCount(), 0);

    // Completa la callback sottostante per evitare
    // di lasciare operazioni asincrone pendenti.
    deferred.resolve();

    await delay();

    manager.destroy();
});


test("Cancellazione di un identificativo inesistente", () => {

    const manager = new AnimationManager();

    assert.equal(manager.cancel(999), false);

    manager.destroy();
});


test("Cancellazione di tutte le animazioni", async () => {

    const manager = new AnimationManager({
        defaultDuration: 1000
    });

    const first = manager.play(() => "first");
    const second = manager.play(() => "second");
    const third = manager.play(() => "third");

    const results = Promise.allSettled([
        first,
        second,
        third
    ]);

    assert.equal(manager.getActiveAnimationCount(), 3);

    manager.cancelAll();

    const settled = await results;

    assert.equal(manager.getActiveAnimationCount(), 0);
    assert.equal(manager.isAnimating(), false);

    for (const result of settled) {
        assert.equal(result.status, "rejected");
        assert.ok(
            result.reason instanceof AnimationCancelledError
        );
    }

    manager.destroy();
});


test("Lo stato delle animazioni viene aggiornato", async () => {

    const manager = new AnimationManager({
        defaultDuration: 1000
    });

    const promise = manager.play(() => undefined);

    assert.equal(manager.isAnimating(), true);
    assert.equal(manager.getActiveAnimationCount(), 1);

    manager.cancel(promise.animationId);

    await assert.rejects(
        promise,
        AnimationCancelledError
    );

    assert.equal(manager.isAnimating(), false);
    assert.equal(manager.getActiveAnimationCount(), 0);

    manager.destroy();
});


/* ============================================
   RESOURCE MANAGEMENT
   ============================================ */

test("Distruzione e cancellazione delle risorse", async () => {

    const manager = new AnimationManager({
        defaultDuration: 1000
    });

    const first = manager.play(() => undefined);
    const second = manager.play(() => undefined);

    const results = Promise.allSettled([
        first,
        second
    ]);

    manager.destroy();

    const settled = await results;

    assert.equal(manager.destroyed, true);
    assert.equal(manager.activeAnimations.size, 0);

    for (const result of settled) {
        assert.equal(result.status, "rejected");
        assert.ok(
            result.reason instanceof AnimationCancelledError
        );
    }
});


test("Distruzione ripetuta", () => {

    const manager = new AnimationManager();

    manager.destroy();
    manager.destroy();

    assert.equal(manager.destroyed, true);
});


test("Rifiuto delle operazioni dopo la distruzione", () => {

    const manager = new AnimationManager();

    manager.destroy();

    assert.throws(
        () => manager.play(() => undefined),
        Error
    );

    assert.throws(
        () => manager.wait(),
        Error
    );

    assert.throws(
        () => manager.setSpeed(2),
        Error
    );

    assert.throws(
        () => manager.getSpeed(),
        Error
    );

    assert.throws(
        () => manager.cancelAll(),
        Error
    );
});
