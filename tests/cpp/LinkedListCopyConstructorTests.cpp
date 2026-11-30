#include "LinkedList.hpp"

#include <cassert>
#include <iostream>

// ============================================
// COPY CONSTRUCTOR
// ============================================

void test_copy_constructor() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);
    original.push_back(30);

    LinkedList copy(original);

    assert(copy.size() == 3);
    assert(copy.at(0) == 10);
    assert(copy.at(1) == 20);
    assert(copy.at(2) == 30);
}

void test_copy_constructor_independence() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);

    LinkedList copy(original);

    copy.at(0) = 100;
    copy.push_back(30);

    assert(original.size() == 2);
    assert(original.at(0) == 10);
    assert(original.at(1) == 20);

    assert(copy.size() == 3);
    assert(copy.at(0) == 100);
    assert(copy.at(2) == 30);
}

void test_copy_constructor_empty_list() {

    LinkedList original;

    LinkedList copy(original);

    assert(copy.empty());
    assert(copy.size() == 0);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_copy_constructor();
    test_copy_constructor_independence();
    test_copy_constructor_empty_list();

    std::cout
        << "All LinkedList Copy Constructor tests passed!"
        << std::endl;

    return 0;
}