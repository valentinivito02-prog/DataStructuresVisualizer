
#include "LinkedList.hpp"

#include <cassert>
#include <iostream>

// ============================================
// COPY ASSIGNMENT OPERATOR
// ============================================

void test_copy_assignment() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);
    original.push_back(30);

    LinkedList copy;

    copy.push_back(100);

    copy = original;

    assert(copy.size() == 3);
    assert(copy.at(0) == 10);
    assert(copy.at(1) == 20);
    assert(copy.at(2) == 30);
}

void test_copy_assignment_independence() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);

    LinkedList copy;

    copy = original;

    copy.at(0) = 100;
    copy.pop_back();

    assert(original.size() == 2);
    assert(original.at(0) == 10);
    assert(original.at(1) == 20);

    assert(copy.size() == 1);
    assert(copy.at(0) == 100);
}

void test_copy_assignment_empty_list() {

    LinkedList original;

    LinkedList copy;

    copy.push_back(10);
    copy.push_back(20);

    copy = original;

    assert(copy.empty());
    assert(copy.size() == 0);
}

void test_copy_self_assignment() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    list = list;

    assert(list.size() == 2);
    assert(list.at(0) == 10);
    assert(list.at(1) == 20);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_copy_assignment();
    test_copy_assignment_independence();
    test_copy_assignment_empty_list();
    test_copy_self_assignment();

    std::cout
        << "All LinkedList Copy Assignment tests passed!"
        << std::endl;

    return 0;
}
