
#include "LinkedList.hpp"

#include <cassert>
#include <iostream>
#include <utility>

// ============================================
// MOVE CONSTRUCTOR
// ============================================

void test_move_constructor() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);
    original.push_back(30);

    LinkedList moved(std::move(original));

    // Verifica del contenuto della lista destinazione
    assert(moved.size() == 3);

    assert(moved.at(0) == 10);
    assert(moved.at(1) == 20);
    assert(moved.at(2) == 30);

    // Verifica dello stato della lista sorgente
    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_constructor_reuse_source() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);

    LinkedList moved(std::move(original));

    // Riutilizzo della lista sorgente
    original.push_back(30);

    assert(original.size() == 1);
    assert(original.front() == 30);

    // Verifica che la destinazione mantenga i dati originali
    assert(moved.size() == 2);

    assert(moved.at(0) == 10);
    assert(moved.at(1) == 20);
}

void test_move_constructor_empty_list() {

    LinkedList original;

    LinkedList moved(std::move(original));

    assert(moved.empty());
    assert(moved.size() == 0);

    assert(original.empty());
    assert(original.size() == 0);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_move_constructor();

    test_move_constructor_reuse_source();

    test_move_constructor_empty_list();

    std::cout
        << "All LinkedList Move Constructor tests passed!"
        << std::endl;

    return 0;
}
