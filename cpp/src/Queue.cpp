
#include "Queue.hpp"

#include <stdexcept>
#include <utility>

// ============================================
// COSTRUTTORI
// ============================================

Queue::Queue()
    : data() {
}

Queue::Queue(const Queue& other)
    : data(other.data) {
}

Queue::Queue(Queue&& other) noexcept
    : data(std::move(other.data)) {
}

// ============================================
// COPY ASSIGNMENT OPERATOR
// ============================================

Queue& Queue::operator=(const Queue& other) {

    if (this != &other) {
        data = other.data;
    }

    return *this;
}

// ============================================
// MOVE ASSIGNMENT OPERATOR
// ============================================

Queue& Queue::operator=(Queue&& other) noexcept {

    if (this != &other) {
        data = std::move(other.data);
    }

    return *this;
}

// ============================================
// INSERIMENTO DI UN ELEMENTO
// ============================================

void Queue::enqueue(int value) {

    data.push_back(value);
}

// ============================================
// RIMOZIONE DEL PRIMO ELEMENTO
// ============================================

void Queue::dequeue() {

    if (empty()) {
        throw std::out_of_range(
            "Cannot remove from an empty Queue."
        );
    }

    data.pop_front();
}

// ============================================
// ACCESSO AL PRIMO ELEMENTO
// ============================================

int& Queue::front() {

    if (empty()) {
        throw std::out_of_range(
            "Cannot access front of an empty Queue."
        );
    }

    return data.front();
}

const int& Queue::front() const {

    if (empty()) {
        throw std::out_of_range(
            "Cannot access front of an empty Queue."
        );
    }

    return data.front();
}

// ============================================
// INFORMAZIONI SULLA QUEUE
// ============================================

std::size_t Queue::size() const noexcept {

    return data.size();
}

bool Queue::empty() const noexcept {

    return data.empty();
}

// ============================================
// CANCELLAZIONE DI TUTTI GLI ELEMENTI
// ============================================

void Queue::clear() noexcept {

    data.clear();
}
