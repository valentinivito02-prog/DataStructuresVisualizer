
#include "Queue.hpp"

#include <cassert>
#include <iostream>
#include <utility>

// ============================================
// MOVE ASSIGNMENT
// ============================================

void test_move_assignment_empty_queue() {

    Queue original;
    Queue destination;

    destination.enqueue(100);

    destination = std::move(original);

    assert(destination.empty());
    assert(destination.size() == 0);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_assignment_multiple_elements() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    Queue destination;

    destination = std::move(original);

    assert(destination.size() == 3);
    assert(destination.front() == 10);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_assignment_replaces_existing_elements() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);

    Queue destination;

    destination.enqueue(100);
    destination.enqueue(200);
    destination.enqueue(300);

    destination = std::move(original);

    assert(destination.size() == 2);
    assert(destination.front() == 10);

    assert(original.empty());
}

void test_move_assignment_preserves_fifo_order() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    Queue destination;

    destination = std::move(original);

    assert(destination.front() == 10);

    destination.dequeue();

    assert(destination.front() == 20);

    destination.dequeue();

    assert(destination.front() == 30);

    destination.dequeue();

    assert(destination.empty());
}

void test_move_assignment_source_reusability() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);

    Queue destination;

    destination = std::move(original);

    assert(original.empty());

    original.enqueue(100);
    original.enqueue(200);

    assert(original.size() == 2);
    assert(original.front() == 100);

    assert(destination.size() == 2);
    assert(destination.front() == 10);
}

void test_move_assignment_self_move() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    original = std::move(original);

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

    test_move_assignment_empty_queue();

    test_move_assignment_multiple_elements();

    test_move_assignment_replaces_existing_elements();

    test_move_assignment_preserves_fifo_order();

    test_move_assignment_source_reusability();

    test_move_assignment_self_move();

    std::cout
        << "All Queue Move Assignment tests passed!"
        << std::endl;

    return 0;
}
