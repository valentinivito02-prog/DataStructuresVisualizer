
#include "Stack.hpp"

#include <cassert>
#include <iostream>

// ============================================
// COPY CONSTRUCTOR
// ============================================

void test_copy_constructor_empty_stack() {

    Stack original;

    Stack copy(original);

    assert(copy.empty());
    assert(copy.size() == 0);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_copy_constructor_multiple_elements() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack copy(original);

    assert(copy.size() == 3);
    assert(copy.top() == 30);

    assert(original.size() == 3);
    assert(original.top() == 30);
}

void test_copy_constructor_independence() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack copy(original);

    copy.pop();

    assert(copy.size() == 2);
    assert(copy.top() == 20);

    assert(original.size() == 3);
    assert(original.top() == 30);
}

void test_copy_constructor_modification_independence() {

    Stack original;

    original.push(10);
    original.push(20);

    Stack copy(original);

    copy.top() = 50;

    assert(copy.top() == 50);
    assert(original.top() == 20);
}

void test_copy_constructor_preserves_lifo_order() {

    Stack original;

    original.push(10);
    original.push(20);
    original.push(30);

    Stack copy(original);

    assert(copy.top() == 30);

    copy.pop();

    assert(copy.top() == 20);

    copy.pop();

    assert(copy.top() == 10);

    assert(original.size() == 3);
    assert(original.top() == 30);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_copy_constructor_empty_stack();

    test_copy_constructor_multiple_elements();

    test_copy_constructor_independence();

    test_copy_constructor_modification_independence();

    test_copy_constructor_preserves_lifo_order();

    std::cout
        << "All Stack Copy Constructor tests passed!"
        << std::endl;

    return 0;
}
