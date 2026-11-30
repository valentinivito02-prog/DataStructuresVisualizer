
#include "Queue.hpp"

#include <cassert>
#include <iostream>
#include <stdexcept>

// ============================================
// ENQUEUE
// ============================================

void test_enqueue_single_element() {

    Queue queue;

    queue.enqueue(10);

    assert(queue.size() == 1);
    assert(!queue.empty());
    assert(queue.front() == 10);
}

void test_enqueue_multiple_elements() {

    Queue queue;

    queue.enqueue(10);
    queue.enqueue(20);
    queue.enqueue(30);

    assert(queue.size() == 3);
    assert(queue.front() == 10);
}

// ============================================
// DEQUEUE
// ============================================

void test_dequeue() {

    Queue queue;

    queue.enqueue(10);
    queue.enqueue(20);
    queue.enqueue(30);

    queue.dequeue();

    assert(queue.size() == 2);
    assert(queue.front() == 20);
}

void test_dequeue_multiple_elements() {

    Queue queue;

    queue.enqueue(10);
    queue.enqueue(20);
    queue.enqueue(30);

    queue.dequeue();
    queue.dequeue();

    assert(queue.size() == 1);
    assert(queue.front() == 30);
}

// ============================================
// FIFO
// ============================================

void test_fifo_behavior() {

    Queue queue;

    queue.enqueue(10);
    queue.enqueue(20);
    queue.enqueue(30);

    assert(queue.front() == 10);

    queue.dequeue();

    assert(queue.front() == 20);

    queue.dequeue();

    assert(queue.front() == 30);

    queue.dequeue();

    assert(queue.empty());
}

// ============================================
// FRONT
// ============================================

void test_front_modification() {

    Queue queue;

    queue.enqueue(10);
    queue.enqueue(20);

    queue.front() = 50;

    assert(queue.front() == 50);
}

void test_front_const() {

    Queue queue;

    queue.enqueue(10);
    queue.enqueue(20);

    const Queue& const_queue = queue;

    assert(const_queue.front() == 10);
}

// ============================================
// EMPTY QUEUE
// ============================================

void test_dequeue_empty_queue() {

    Queue queue;

    bool exception_thrown = false;

    try {

        queue.dequeue();

    } catch (const std::out_of_range&) {

        exception_thrown = true;
    }

    assert(exception_thrown);
}

void test_front_empty_queue() {

    Queue queue;

    bool exception_thrown = false;

    try {

        queue.front();

    } catch (const std::out_of_range&) {

        exception_thrown = true;
    }

    assert(exception_thrown);
}

// ============================================
// SIZE AND EMPTY
// ============================================

void test_size_and_empty() {

    Queue queue;

    assert(queue.empty());
    assert(queue.size() == 0);

    queue.enqueue(10);

    assert(!queue.empty());
    assert(queue.size() == 1);

    queue.enqueue(20);

    assert(queue.size() == 2);

    queue.dequeue();

    assert(queue.size() == 1);
}

// ============================================
// CLEAR
// ============================================

void test_clear_empty_queue() {

    Queue queue;

    queue.clear();

    assert(queue.empty());
    assert(queue.size() == 0);
}

void test_clear_multiple_elements() {

    Queue queue;

    queue.enqueue(10);
    queue.enqueue(20);
    queue.enqueue(30);

    queue.clear();

    assert(queue.empty());
    assert(queue.size() == 0);
}

void test_clear_repeatedly() {

    Queue queue;

    queue.enqueue(10);
    queue.enqueue(20);

    queue.clear();
    queue.clear();

    assert(queue.empty());
}

// ============================================
// REUSE AFTER CLEAR
// ============================================

void test_reuse_after_clear() {

    Queue queue;

    queue.enqueue(10);
    queue.enqueue(20);

    queue.clear();

    queue.enqueue(30);

    assert(queue.size() == 1);
    assert(queue.front() == 30);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_enqueue_single_element();
    test_enqueue_multiple_elements();

    test_dequeue();
    test_dequeue_multiple_elements();

    test_fifo_behavior();

    test_front_modification();
    test_front_const();

    test_dequeue_empty_queue();
    test_front_empty_queue();

    test_size_and_empty();

    test_clear_empty_queue();
    test_clear_multiple_elements();
    test_clear_repeatedly();

    test_reuse_after_clear();

    std::cout
        << "All Queue tests passed!"
        << std::endl;

    return 0;
}
