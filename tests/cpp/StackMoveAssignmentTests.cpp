
#include "Stack.hpp"

#include <cassert>
#include <iostream>
#include <utility>

// ============================================
// MOVE ASSIGNMENT
// ============================================

void test_move_assignment_empty_stack() {

    Stack original;
    Stack destination;

    destination = std::move(original);

    assert(destination.empty());
    assert(destination.size() == 0);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_assignment_multiple_elements() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack destination;

    destination.push(100);
    destination.push(200);

    destination = std::move(original);

    assert(destination.size() == 3);
    assert(destination.top() == 30);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_assignment_lifo_order() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack destination;

    destination = std::move(original);

    assert(destination.top() == 30);

    destination.pop();

    assert(destination.top() == 20);

    destination.pop();

    assert(destination.top() == 10);

    assert(original.empty());
}

void test_move_assignment_reuse_original() {

    Stack original;

    original.push(10);
    original.push(20);

    Stack destination;

    destination = std::move(original);

    original.push(50);

    assert(original.size() == 1);
    assert(original.top() == 50);

    assert(destination.size() == 2);
    assert(destination.top() == 20);
}

void test_move_assignment_independence() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack destination;

    destination = std::move(original);

    destination.pop();

    assert(destination.size() == 2);
    assert(destination.top() == 20);

    assert(original.empty());
}

void test_move_assignment_self_move() {

    Stack stack;

    stack.push(10);
    stack.push(20);
    stack.push(30);

    stack = std::move(stack);

    assert(stack.size() == 3);
    assert(stack.top() == 30);

    stack.pop();

    assert(stack.top() == 20);
    assert(stack.size() == 2);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_move_assignment_empty_stack();

    test_move_assignment_multiple_elements();

    test_move_assignment_lifo_order();

    test_move_assignment_reuse_original();

    test_move_assignment_independence();

    test_move_assignment_self_move();

    std::cout
        << "All Stack Move Assignment tests passed!"
        << std::endl;

    return 0;
}
