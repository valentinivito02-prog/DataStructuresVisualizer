
#include "Stack.hpp"

#include <stdexcept>
#include <utility>

// ============================================
// COSTRUTTORI
// ============================================

Stack::Stack()
    : data() {
}

Stack::Stack(const Stack& other)
    : data(other.data) {
}

Stack::Stack(Stack&& other) noexcept
    : data(std::move(other.data)) {
}

// ============================================
// COPY ASSIGNMENT OPERATOR
// ============================================

Stack& Stack::operator=(const Stack& other) {

    if (this != &other) {
        data = other.data;
    }

    return *this;
}

// ============================================
// MOVE ASSIGNMENT OPERATOR
// ============================================

Stack& Stack::operator=(Stack&& other) noexcept {

    if (this != &other) {
        data = std::move(other.data);
    }

    return *this;
}

// ============================================
// INSERIMENTO DI UN ELEMENTO
// ============================================

void Stack::push(int value) {

    data.push_back(value);
}

// ============================================
// RIMOZIONE DELL'ELEMENTO SUPERIORE
// ============================================

void Stack::pop() {

    if (empty()) {
        throw std::out_of_range(
            "Cannot remove from an empty Stack."
        );
    }

    data.remove_at(data.size() - 1);
}

// ============================================
// ACCESSO ALL'ELEMENTO SUPERIORE
// ============================================

int& Stack::top() {

    if (empty()) {
        throw std::out_of_range(
            "Cannot access top of an empty Stack."
        );
    }

    return data.at(data.size() - 1);
}

const int& Stack::top() const {

    if (empty()) {
        throw std::out_of_range(
            "Cannot access top of an empty Stack."
        );
    }

    return data.at(data.size() - 1);
}

// ============================================
// INFORMAZIONI SULLO STACK
// ============================================

std::size_t Stack::size() const noexcept {

    return data.size();
}

bool Stack::empty() const noexcept {

    return data.empty();
}

// ============================================
// CANCELLAZIONE DI TUTTI GLI ELEMENTI
// ============================================

void Stack::clear() noexcept {

    data.clear();
}
