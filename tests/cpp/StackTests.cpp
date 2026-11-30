
#include "Stack.hpp"

#include <cassert>
#include <iostream>
#include <stdexcept>

// ============================================
// PUSH
// ============================================

void test_push_single_element() {

    Stack stack;

    stack.push(10);

    assert(stack.size() == 1);
    assert(!stack.empty());
    assert(stack.top() == 10);
}

void test_push_multiple_elements() {

    Stack stack;

    stack.push(10);
    stack.push(20);
    stack.push(30);

    assert(stack.size() == 3);
    assert(stack.top() == 30);
}

// ============================================
// POP
// ============================================

void test_pop() {

    Stack stack;

    stack.push(10);
    stack.push(20);
    stack.push(30);

    stack.pop();

    assert(stack.size() == 2);
    assert(stack.top() == 20);
}

void test_pop_multiple_elements() {

    Stack stack;

    stack.push(10);
    stack.push(20);
    stack.push(30);

    stack.pop();
    stack.pop();

    assert(stack.size() == 1);
    assert(stack.top() == 10);
}

// ============================================
// LIFO
// ============================================

void test_lifo_behavior() {

    Stack stack;

    stack.push(10);
    stack.push(20);
    stack.push(30);

    assert(stack.top() == 30);

    stack.pop();

    assert(stack.top() == 20);

    stack.pop();

    assert(stack.top() == 10);

    stack.pop();

    assert(stack.empty());
}

// ============================================
// TOP
// ============================================

void test_top_modification() {

    Stack stack;

    stack.push(10);
    stack.push(20);

    stack.top() = 50;

    assert(stack.top() == 50);
}

void test_top_const() {

    Stack stack;

    stack.push(10);
    stack.push(20);

    const Stack& const_stack = stack;

    assert(const_stack.top() == 20);
}

// ============================================
// EMPTY STACK
// ============================================

void test_pop_empty_stack() {

    Stack stack;

    bool exception_thrown = false;

    try {

        stack.pop();

    } catch (const std::out_of_range&) {

        exception_thrown = true;
    }

    assert(exception_thrown);
}

void test_top_empty_stack() {

    Stack stack;

    bool exception_thrown = false;

    try {

        stack.top();

    } catch (const std::out_of_range&) {

        exception_thrown = true;
    }

    assert(exception_thrown);
}

// ============================================
// SIZE AND EMPTY
// ============================================

void test_size_and_empty() {

    Stack stack;

    assert(stack.empty());
    assert(stack.size() == 0);

    stack.push(10);

    assert(!stack.empty());
    assert(stack.size() == 1);

    stack.push(20);

    assert(stack.size() == 2);

    stack.pop();

    assert(stack.size() == 1);
}

// ============================================
// CLEAR
// ============================================

void test_clear_empty_stack() {

    Stack stack;

    stack.clear();

    assert(stack.empty());
    assert(stack.size() == 0);
}

void test_clear_multiple_elements() {

    Stack stack;

    stack.push(10);
    stack.push(20);
    stack.push(30);

    stack.clear();

    assert(stack.empty());
    assert(stack.size() == 0);
}

void test_clear_repeatedly() {

    Stack stack;

    stack.push(10);
    stack.push(20);

    stack.clear();
    stack.clear();

    assert(stack.empty());
}

// ============================================
// REUSE AFTER CLEAR
// ============================================

void test_reuse_after_clear() {

    Stack stack;

    stack.push(10);
    stack.push(20);

    stack.clear();

    stack.push(30);

    assert(stack.size() == 1);
    assert(stack.top() == 30);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_push_single_element();
    test_push_multiple_elements();

    test_pop();
    test_pop_multiple_elements();

    test_lifo_behavior();

    test_top_modification();
    test_top_const();

    test_pop_empty_stack();
    test_top_empty_stack();

    test_size_and_empty();

    test_clear_empty_stack();
    test_clear_multiple_elements();
    test_clear_repeatedly();

    test_reuse_after_clear();

    std::cout
        << "All Stack tests passed!"
        << std::endl;

    return 0;
}
