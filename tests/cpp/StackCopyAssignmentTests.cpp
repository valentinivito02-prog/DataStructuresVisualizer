
#include "Stack.hpp"

#include <cassert>
#include <iostream>

// ============================================
// COPY ASSIGNMENT
// ============================================

void test_copy_assignment_empty_stack() {

    Stack original;
    Stack destination;

    destination = original;

    assert(destination.empty());
    assert(destination.size() == 0);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_copy_assignment_multiple_elements() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack destination;

    destination.push(100);
    destination.push(200);

    destination = original;

    assert(destination.size() == 3);
    assert(destination.top() == 30);

    assert(original.size() == 3);
    assert(original.top() == 30);
}

void test_copy_assignment_independence() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack destination;

    destination = original;

    destination.pop();

    assert(destination.size() == 2);
    assert(destination.top() == 20);

    assert(original.size() == 3);
    assert(original.top() == 30);
}

void test_copy_assignment_modification_independence() {

    Stack original;

    original.push(10);
    original.push(20);

    Stack destination;

    destination = original;

    destination.top() = 50;

    assert(destination.top() == 50);
    assert(original.top() == 20);
}

void test_copy_assignment_preserves_lifo_order() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack destination;

    destination = original;

    assert(destination.top() == 30);

    destination.pop();

    assert(destination.top() == 20);

    destination.pop();

    assert(destination.top() == 10);

    assert(original.size() == 3);
    assert(original.top() == 30);
}

void test_copy_assignment_self_assignment() {

    Stack stack;

    stack.push(10);
    stack.push(20);
    stack.push(30);

    stack = stack;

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

    test_copy_assignment_empty_stack();

    test_copy_assignment_multiple_elements();

    test_copy_assignment_independence();

    test_copy_assignment_modification_independence();

    test_copy_assignment_preserves_lifo_order();

    test_copy_assignment_self_assignment();

    std::cout
        << "All Stack Copy Assignment tests passed!"
        << std::endl;

    return 0;
}
