
#include "Stack.hpp"

#include <cassert>
#include <iostream>

// ============================================
// MOVE CONSTRUCTOR
// ============================================

void test_move_constructor_empty_stack() {

    Stack original;

    Stack moved(std::move(original));

    assert(moved.empty());
    assert(moved.size() == 0);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_constructor_multiple_elements() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack moved(std::move(original));

    assert(moved.size() == 3);
    assert(moved.top() == 30);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_constructor_lifo_order() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack moved(std::move(original));

    assert(moved.top() == 30);

    moved.pop();

    assert(moved.top() == 20);

    moved.pop();

    assert(moved.top() == 10);

    assert(original.empty());
}

void test_move_constructor_reuse_original() {

    Stack original;

    original.push(10);
    original.push(20);

    Stack moved(std::move(original));

    original.push(50);

    assert(original.size() == 1);
    assert(original.top() == 50);

    assert(moved.size() == 2);
    assert(moved.top() == 20);
}

void test_move_constructor_independence() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack moved(std::move(original));

    moved.pop();

    assert(moved.size() == 2);
    assert(moved.top() == 20);

    assert(original.empty());
}

// ============================================
// MAIN
// ============================================

int main() {

    test_move_constructor_empty_stack();

    test_move_constructor_multiple_elements();

    test_move_constructor_lifo_order();

    test_move_constructor_reuse_original();

    test_move_constructor_independence();

    std::cout
        << "All Stack Move Constructor tests passed!"
        << std::endl;

    return 0;
}
