
#include "LinkedList.hpp"

#include <cassert>
#include <iostream>
#include <utility>

// ============================================
// MOVE ASSIGNMENT OPERATOR
// ============================================

void test_move_assignment() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);
    original.push_back(30);

    LinkedList destination;

    destination.push_back(100);
    destination.push_back(200);

    destination = std::move(original);

    // Verifica del contenuto della destinazione
    assert(destination.size() == 3);

    assert(destination.at(0) == 10);
    assert(destination.at(1) == 20);
    assert(destination.at(2) == 30);

    // Verifica che i vecchi elementi siano stati sostituiti
    assert(!destination.contains(100));
    assert(!destination.contains(200));

    // Verifica dello stato della sorgente
    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_assignment_reuse_source() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);

    LinkedList destination;

    destination.push_back(100);

    destination = std::move(original);

    // Riutilizzo della lista sorgente
    original.push_back(30);

    assert(original.size() == 1);
    assert(original.front() == 30);

    // La destinazione conserva gli elementi trasferiti
    assert(destination.size() == 2);

    assert(destination.at(0) == 10);
    assert(destination.at(1) == 20);
}

void test_move_assignment_empty_source() {

    LinkedList original;

    LinkedList destination;

    destination.push_back(10);
    destination.push_back(20);

    destination = std::move(original);

    // La destinazione deve diventare vuota
    assert(destination.empty());
    assert(destination.size() == 0);

    // Anche la sorgente deve essere vuota
    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_self_assignment() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    list = std::move(list);

    // La lista deve conservare il proprio contenuto
    assert(list.size() == 3);

    assert(list.at(0) == 10);
    assert(list.at(1) == 20);
    assert(list.at(2) == 30);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_move_assignment();

    test_move_assignment_reuse_source();

    test_move_assignment_empty_source();

    test_move_self_assignment();

    std::cout
        << "All LinkedList Move Assignment tests passed!"
        << std::endl;

    return 0;
}
