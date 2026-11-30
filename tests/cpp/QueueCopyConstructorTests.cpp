
#include "Queue.hpp"

#include <cassert>
#include <iostream>

// ============================================
// COPY CONSTRUCTOR
// ============================================

void test_copy_constructor_empty_queue() {

    Queue original;

    Queue copy(original);

    assert(copy.empty());
    assert(copy.size() == 0);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_copy_constructor_multiple_elements() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    Queue copy(original);

    assert(copy.size() == 3);
    assert(copy.front() == 10);

    assert(original.size() == 3);
    assert(original.front() == 10);
}

void test_copy_constructor_independence() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    Queue copy(original);

    copy.dequeue();

    assert(copy.size() == 2);
    assert(copy.front() == 20);

    assert(original.size() == 3);
    assert(original.front() == 10);
}

void test_copy_constructor_modification_independence() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);

    Queue copy(original);

    copy.front() = 50;

    assert(copy.front() == 50);
    assert(original.front() == 10);
}

void test_copy_constructor_preserves_fifo_order() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    Queue copy(original);

    assert(copy.front() == 10);

    copy.dequeue();

    assert(copy.front() == 20);

    copy.dequeue();

    assert(copy.front() == 30);

    assert(original.size() == 3);
    assert(original.front() == 10);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_copy_constructor_empty_queue();

    test_copy_constructor_multiple_elements();

    test_copy_constructor_independence();

    test_copy_constructor_modification_independence();

    test_copy_constructor_preserves_fifo_order();

    std::cout
        << "All Queue Copy Constructor tests passed!"
        << std::endl;

    return 0;
}
