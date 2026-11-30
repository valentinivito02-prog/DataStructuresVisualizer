
#include "LinkedList.hpp"

#include <cassert>
#include <iostream>
#include <utility>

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
// MOVE CONSTRUCTOR
// ============================================

void test_move_constructor() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);
    original.push_back(30);

    LinkedList moved(std::move(original));

    assert(moved.size() == 3);
    assert(moved.at(0) == 10);
    assert(moved.at(1) == 20);
    assert(moved.at(2) == 30);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_constructor_reuse_source() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);

    LinkedList moved(std::move(original));

    original.push_back(30);

    assert(original.size() == 1);
    assert(original.front() == 30);

    assert(moved.size() == 2);
    assert(moved.at(0) == 10);
    assert(moved.at(1) == 20);
}

void test_move_constructor_empty_list() {

    LinkedList original;

    LinkedList moved(std::move(original));

    assert(moved.empty());
    assert(original.empty());
}

// ============================================
// MOVE ASSIGNMENT OPERATOR
// ============================================

void test_move_assignment() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);
    original.push_back(30);

    LinkedList moved;

    moved.push_back(100);
    moved.push_back(200);

    moved = std::move(original);

    assert(moved.size() == 3);
    assert(moved.at(0) == 10);
    assert(moved.at(1) == 20);
    assert(moved.at(2) == 30);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_assignment_reuse_source() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);

    LinkedList moved;

    moved = std::move(original);

    original.push_back(30);

    assert(original.size() == 1);
    assert(original.front() == 30);

    assert(moved.size() == 2);
    assert(moved.at(0) == 10);
    assert(moved.at(1) == 20);
}

void test_move_assignment_empty_list() {

    LinkedList original;

    LinkedList moved;

    moved.push_back(10);

    moved = std::move(original);

    assert(moved.empty());
    assert(original.empty());
}

void test_move_self_assignment() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    list = std::move(list);

    assert(list.size() == 2);
    assert(list.at(0) == 10);
    assert(list.at(1) == 20);
}

// ============================================
// COPIA E SPOSTAMENTO IN SEQUENZA
// ============================================

void test_copy_after_move() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);

    LinkedList moved(std::move(original));

    LinkedList copy(moved);

    assert(copy.size() == 2);
    assert(copy.at(0) == 10);
    assert(copy.at(1) == 20);

    assert(moved.size() == 2);
}

void test_move_after_copy() {

    LinkedList original;

    original.push_back(10);
    original.push_back(20);

    LinkedList copy(original);

    LinkedList moved(std::move(copy));

    assert(moved.size() == 2);
    assert(moved.at(0) == 10);
    assert(moved.at(1) == 20);

    assert(copy.empty());
}

// ============================================
// MAIN
// ============================================

int main() {

    // COPY CONSTRUCTOR
    test_copy_constructor();
    test_copy_constructor_independence();
    test_copy_constructor_empty_list();

    std::cout
        << "All LinkedList Copy Constructor tests passed!"
        << std::endl;

    return 0;
}
