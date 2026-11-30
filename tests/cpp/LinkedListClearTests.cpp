
#include "LinkedList.hpp"

#include <cassert>
#include <iostream>

// ============================================
// TEST CLEAR SU LISTA VUOTA
// ============================================

void test_clear_empty_list() {

    LinkedList list;

    list.clear();

    assert(list.empty());
    assert(list.size() == 0);
}

// ============================================
// TEST CLEAR SU LISTA CON PIU ELEMENTI
// ============================================

void test_clear_multiple_elements() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    list.clear();

    assert(list.empty());
    assert(list.size() == 0);
}

// ============================================
// TEST CLEAR SU UN SOLO ELEMENTO
// ============================================

void test_clear_single_element() {

    LinkedList list;

    list.push_back(10);

    list.clear();

    assert(list.empty());
    assert(list.size() == 0);
}

// ============================================
// TEST CLEAR RIPETUTO
// ============================================

void test_clear_multiple_times() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    list.clear();
    list.clear();

    assert(list.empty());
    assert(list.size() == 0);
}

// ============================================
// TEST RIUTILIZZO DOPO CLEAR
// ============================================

void test_reuse_after_clear() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    list.clear();

    list.push_back(30);
    list.push_front(40);

    assert(list.size() == 2);
    assert(list.at(0) == 40);
    assert(list.at(1) == 30);
}

// ============================================
// TEST INSERIMENTO DOPO CLEAR
// ============================================

void test_insert_after_clear() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    list.clear();

    list.insert(0, 50);

    assert(list.size() == 1);
    assert(list.front() == 50);
    assert(list.back() == 50);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_clear_empty_list();
    test_clear_multiple_elements();
    test_clear_single_element();
    test_clear_multiple_times();
    test_reuse_after_clear();
    test_insert_after_clear();

    std::cout << "All LinkedList clear tests passed!"
              << std::endl;

    return 0;
}
