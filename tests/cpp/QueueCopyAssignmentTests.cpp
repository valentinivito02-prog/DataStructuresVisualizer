
#include "Queue.hpp"

#include <cassert>
#include <iostream>

// ============================================
// COPY ASSIGNMENT
// ============================================

void test_copy_assignment_empty_queue() {

    Queue original;
    Queue destination;

    destination.enqueue(100);

    destination = original;

    assert(destination.empty());
    assert(destination.size() == 0);
    assert(original.empty());
}

void test_copy_assignment_multiple_elements() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    Queue destination;

    destination = original;

    assert(destination.size() == 3);
    assert(destination.front() == 10);

    assert(original.size() == 3);
    assert(original.front() == 10);
}

void test_copy_assignment_replaces_existing_elements() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);

    Queue destination;

    destination.enqueue(100);
    destination.enqueue(200);
    destination.enqueue(300);

    destination = original;

    assert(destination.size() == 2);
    assert(destination.front() == 10);

    destination.dequeue();

    assert(destination.front() == 20);
    assert(destination.size() == 1);
}

void test_copy_assignment_independence() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    Queue destination;

    destination = original;

    destination.dequeue();

    assert(destination.size() == 2);
    assert(destination.front() == 20);

    assert(original.size() == 3);
    assert(original.front() == 10);
}

void test_copy_assignment_modification_independence() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);

    Queue destination;

    destination = original;

    destination.front() = 50;

    assert(destination.front() == 50);
    assert(original.front() == 10);
}

void test_copy_assignment_self_assignment() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    original = original;

    assert(original.size() == 3);
    assert(original.front() == 10);

    original.dequeue();

    assert(original.front() == 20);
    assert(original.size() == 2);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_copy_assignment_empty_queue();

    test_copy_assignment_multiple_elements();

    test_copy_assignment_replaces_existing_elements();

    test_copy_assignment_independence();

    test_copy_assignment_modification_independence();

    test_copy_assignment_self_assignment();

    std::cout
        << "All Queue Copy Assignment tests passed!"
        << std::endl;

    return 0;
}
