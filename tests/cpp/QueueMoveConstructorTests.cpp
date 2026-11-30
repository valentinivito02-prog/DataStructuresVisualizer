
#include "Queue.hpp"

#include <cassert>
#include <iostream>
#include <utility>

// ============================================
// MOVE CONSTRUCTOR
// ============================================

void test_move_constructor_empty_queue() {

    Queue original;

    Queue moved(std::move(original));

    assert(moved.empty());
    assert(moved.size() == 0);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_constructor_multiple_elements() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    Queue moved(std::move(original));

    assert(moved.size() == 3);
    assert(moved.front() == 10);

    assert(original.empty());
    assert(original.size() == 0);
}

void test_move_constructor_preserves_fifo_order() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    Queue moved(std::move(original));

    assert(moved.front() == 10);

    moved.dequeue();

    assert(moved.front() == 20);

    moved.dequeue();

    assert(moved.front() == 30);

    moved.dequeue();

    assert(moved.empty());
}

void test_move_constructor_source_reusability() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);

    Queue moved(std::move(original));

    assert(original.empty());

    original.enqueue(100);
    original.enqueue(200);

    assert(original.size() == 2);
    assert(original.front() == 100);

    assert(moved.size() == 2);
    assert(moved.front() == 10);
}

void test_move_constructor_destination_independence() {

    Queue original;

    original.enqueue(10);
    original.enqueue(20);
    original.enqueue(30);

    Queue moved(std::move(original));

    moved.front() = 50;

    assert(moved.front() == 50);
    assert(original.empty());
}

// ============================================
// MAIN
// ============================================

int main() {

    test_move_constructor_empty_queue();

    test_move_constructor_multiple_elements();

    test_move_constructor_preserves_fifo_order();

    test_move_constructor_source_reusability();

    test_move_constructor_destination_independence();

    std::cout
        << "All Queue Move Constructor tests passed!"
        << std::endl;

    return 0;
}
