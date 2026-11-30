
#include "DynamicArray.hpp"

#include <cassert>
#include <iostream>
#include <stdexcept>
#include <utility>

// ==============================
// INSERT TESTS
// ==============================

// Inserimento all'inizio
void test_insert_at_beginning() {
    DynamicArray numbers(4);

    numbers.push_back(20);
    numbers.push_back(30);
    numbers.insert(0, 10);

    assert(numbers.size() == 3);
    assert(numbers.at(0) == 10);
    assert(numbers.at(1) == 20);
    assert(numbers.at(2) == 30);

    std::cout << "[PASS] Insert at beginning\n";
}

// Inserimento al centro
void test_insert_in_middle() {
    DynamicArray numbers(4);

    numbers.push_back(10);
    numbers.push_back(30);
    numbers.insert(1, 20);

    assert(numbers.size() == 3);
    assert(numbers.at(0) == 10);
    assert(numbers.at(1) == 20);
    assert(numbers.at(2) == 30);

    std::cout << "[PASS] Insert in middle\n";
}

// Inserimento alla fine
void test_insert_at_end() {
    DynamicArray numbers(4);

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);
    numbers.insert(numbers.size(), 40);

    assert(numbers.size() == 4);
    assert(numbers.at(3) == 40);

    std::cout << "[PASS] Insert at end\n";
}

// Inserimento con riallocazione
void test_insert_with_resize() {
    DynamicArray numbers(2);

    numbers.push_back(10);
    numbers.push_back(30);
    numbers.insert(1, 20);

    assert(numbers.size() == 3);
    assert(numbers.capacity() == 4);
    assert(numbers.at(0) == 10);
    assert(numbers.at(1) == 20);
    assert(numbers.at(2) == 30);

    std::cout << "[PASS] Insert with resize\n";
}

// Inserimento con indice non valido
void test_insert_invalid_index() {
    DynamicArray numbers(4);

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);

    bool exception_caught = false;

    try {
        numbers.insert(4, 40);
    }
    catch (const std::out_of_range&) {
        exception_caught = true;
    }

    assert(exception_caught);
    assert(numbers.size() == 3);

    std::cout << "[PASS] Insert with invalid index\n";
}

// ==============================
// REMOVE TESTS
// ==============================

// Rimozione del primo elemento
void test_remove_at_beginning() {
    DynamicArray numbers(4);

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);
    numbers.remove_at(0);

    assert(numbers.size() == 2);
    assert(numbers.at(0) == 20);
    assert(numbers.at(1) == 30);

    std::cout << "[PASS] Remove at beginning\n";
}

// Rimozione di un elemento intermedio
void test_remove_in_middle() {
    DynamicArray numbers(4);

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);
    numbers.push_back(40);
    numbers.remove_at(1);

    assert(numbers.size() == 3);
    assert(numbers.at(0) == 10);
    assert(numbers.at(1) == 30);
    assert(numbers.at(2) == 40);

    std::cout << "[PASS] Remove in middle\n";
}

// Rimozione dell'ultimo elemento
void test_remove_at_end() {
    DynamicArray numbers(4);

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);
    numbers.remove_at(2);

    assert(numbers.size() == 2);
    assert(numbers.at(0) == 10);
    assert(numbers.at(1) == 20);

    std::cout << "[PASS] Remove at end\n";
}

// Rimozione con indice non valido
void test_remove_invalid_index() {
    DynamicArray numbers(4);

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);

    bool exception_caught = false;

    try {
        numbers.remove_at(3);
    }
    catch (const std::out_of_range&) {
        exception_caught = true;
    }

    assert(exception_caught);
    assert(numbers.size() == 3);
    assert(numbers.at(0) == 10);
    assert(numbers.at(1) == 20);
    assert(numbers.at(2) == 30);

    std::cout << "[PASS] Remove with invalid index\n";
}

// ==============================
// CLEAR TESTS
// ==============================

// Svuotamento dell'array
void test_clear_array() {
    DynamicArray numbers(4);

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);

    const std::size_t old_capacity = numbers.capacity();

    numbers.clear();

    assert(numbers.empty());
    assert(numbers.size() == 0);
    assert(numbers.capacity() == old_capacity);

    std::cout << "[PASS] Clear array\n";
}

// Svuotamento di un array già vuoto
void test_clear_empty_array() {
    DynamicArray numbers;

    numbers.clear();

    assert(numbers.empty());
    assert(numbers.size() == 0);

    std::cout << "[PASS] Clear empty array\n";
}

// Riutilizzo dopo clear
void test_reuse_after_clear() {
    DynamicArray numbers(2);

    numbers.push_back(10);
    numbers.push_back(20);

    numbers.clear();
    numbers.push_back(30);

    assert(numbers.size() == 1);
    assert(numbers.at(0) == 30);

    std::cout << "[PASS] Reuse after clear\n";
}

// ==============================
// COPY TESTS
// ==============================

// Copy Constructor
void test_copy_constructor() {
    DynamicArray original(4);

    original.push_back(10);
    original.push_back(20);
    original.push_back(30);

    DynamicArray copy(original);

    assert(copy.size() == original.size());
    assert(copy.capacity() == original.capacity());

    for (std::size_t i = 0; i < original.size(); ++i) {
        assert(copy.at(i) == original.at(i));
    }

    // Modifica della copia
    copy.at(0) = 99;

    // L'originale deve rimanere indipendente
    assert(original.at(0) == 10);
    assert(copy.at(0) == 99);

    std::cout << "[PASS] Copy constructor\n";
}

// Copy Assignment Operator
void test_copy_assignment() {
    DynamicArray original(4);

    original.push_back(10);
    original.push_back(20);
    original.push_back(30);

    DynamicArray copy(2);
    copy.push_back(99);

    copy = original;

    assert(copy.size() == 3);
    assert(copy.capacity() == original.capacity());
    assert(copy.at(0) == 10);
    assert(copy.at(1) == 20);
    assert(copy.at(2) == 30);

    copy.at(1) = 99;

    assert(original.at(1) == 20);

    std::cout << "[PASS] Copy assignment\n";
}

// Autoassegnazione tramite copia
void test_copy_self_assignment() {
    DynamicArray numbers;

    numbers.push_back(10);
    numbers.push_back(20);

    numbers = numbers;

    assert(numbers.size() == 2);
    assert(numbers.at(0) == 10);
    assert(numbers.at(1) == 20);

    std::cout << "[PASS] Copy self assignment\n";
}

// ==============================
// MOVE TESTS
// ==============================

// Move Constructor
void test_move_constructor() {
    DynamicArray original;

    original.push_back(10);
    original.push_back(20);
    original.push_back(30);

    DynamicArray moved(std::move(original));

    assert(moved.size() == 3);
    assert(moved.at(0) == 10);
    assert(moved.at(1) == 20);
    assert(moved.at(2) == 30);

    assert(original.empty());
    assert(original.size() == 0);
    assert(original.capacity() == 0);

    std::cout << "[PASS] Move constructor\n";
}

// Move Assignment Operator
void test_move_assignment() {
    DynamicArray original;

    original.push_back(10);
    original.push_back(20);
    original.push_back(30);

    DynamicArray destination;
    destination.push_back(99);

    destination = std::move(original);

    assert(destination.size() == 3);
    assert(destination.at(0) == 10);
    assert(destination.at(1) == 20);
    assert(destination.at(2) == 30);

    assert(original.empty());
    assert(original.size() == 0);
    assert(original.capacity() == 0);

    std::cout << "[PASS] Move assignment\n";
}

// Riutilizzo dell'oggetto dopo uno spostamento
void test_reuse_after_move() {
    DynamicArray original;

    original.push_back(10);
    original.push_back(20);

    DynamicArray destination(std::move(original));

    original.push_back(99);

    assert(original.size() == 1);
    assert(original.at(0) == 99);

    assert(destination.size() == 2);
    assert(destination.at(0) == 10);
    assert(destination.at(1) == 20);

    std::cout << "[PASS] Reuse after move\n";
}

// Autoassegnazione tramite spostamento
void test_move_self_assignment() {
    DynamicArray numbers;

    numbers.push_back(10);
    numbers.push_back(20);

    numbers = std::move(numbers);

    assert(numbers.size() == 2);
    assert(numbers.at(0) == 10);
    assert(numbers.at(1) == 20);

    std::cout << "[PASS] Move self assignment\n";
}

// ==============================
// MAIN
// ==============================

int main() {

    std::cout << "====================================\n";
    std::cout << "   DynamicArray Tests\n";
    std::cout << "====================================\n\n";

    test_insert_at_beginning();
    test_insert_in_middle();
    test_insert_at_end();
    test_insert_with_resize();
    test_insert_invalid_index();

    test_remove_at_beginning();
    test_remove_in_middle();
    test_remove_at_end();
    test_remove_invalid_index();

    test_clear_array();
    test_clear_empty_array();
    test_reuse_after_clear();

    test_copy_constructor();
    test_copy_assignment();
    test_copy_self_assignment();

    test_move_constructor();
    test_move_assignment();
    test_reuse_after_move();
    test_move_self_assignment();

    std::cout << "\nAll tests completed successfully!\n";

    return 0;
}
