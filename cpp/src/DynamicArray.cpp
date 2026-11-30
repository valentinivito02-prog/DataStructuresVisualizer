
#include "DynamicArray.hpp"

#include <stdexcept>
#include <utility>

// Costruttore
DynamicArray::DynamicArray(std::size_t initial_capacity)
    : data(std::make_unique<int[]>(initial_capacity)),
      current_size(0),
      current_capacity(initial_capacity) {
}

// Copy Constructor
DynamicArray::DynamicArray(const DynamicArray& other)
    : data(std::make_unique<int[]>(other.current_capacity)),
      current_size(other.current_size),
      current_capacity(other.current_capacity) {

    for (std::size_t i = 0; i < current_size; ++i) {
        data[i] = other.data[i];
    }
}

// Copy Assignment Operator
DynamicArray& DynamicArray::operator=(const DynamicArray& other) {

    if (this == &other) {
        return *this;
    }

    auto new_data = std::make_unique<int[]>(other.current_capacity);

    for (std::size_t i = 0; i < other.current_size; ++i) {
        new_data[i] = other.data[i];
    }

    data = std::move(new_data);

    current_size = other.current_size;
    current_capacity = other.current_capacity;

    return *this;
}

// Move Constructor
DynamicArray::DynamicArray(DynamicArray&& other) noexcept
    : data(std::move(other.data)),
      current_size(std::exchange(other.current_size, 0)),
      current_capacity(std::exchange(other.current_capacity, 0)) {
}

// Move Assignment Operator
DynamicArray& DynamicArray::operator=(DynamicArray&& other) noexcept {

    if (this == &other) {
        return *this;
    }

    data = std::move(other.data);

    current_size = std::exchange(other.current_size, 0);
    current_capacity = std::exchange(other.current_capacity, 0);

    return *this;
}

// Rialloca la memoria dell'array
void DynamicArray::resize(std::size_t new_capacity) {

    if (new_capacity < current_size) {
        throw std::invalid_argument(
            "New capacity cannot be smaller than current size."
        );
    }

    auto new_data = std::make_unique<int[]>(new_capacity);

    for (std::size_t i = 0; i < current_size; ++i) {
        new_data[i] = data[i];
    }

    data = std::move(new_data);
    current_capacity = new_capacity;
}

// Inserisce un elemento alla fine dell'array
void DynamicArray::push_back(int value) {

    if (current_size == current_capacity) {
        const std::size_t new_capacity =
            (current_capacity == 0) ? 1 : current_capacity * 2;

        resize(new_capacity);
    }

    data[current_size] = value;
    ++current_size;
}

// Inserisce un elemento in una posizione specifica
void DynamicArray::insert(std::size_t index, int value) {

    if (index > current_size) {
        throw std::out_of_range(
            "DynamicArray insertion index out of range."
        );
    }

    if (current_size == current_capacity) {
        const std::size_t new_capacity =
            (current_capacity == 0) ? 1 : current_capacity * 2;

        resize(new_capacity);
    }

    for (std::size_t i = current_size; i > index; --i) {
        data[i] = data[i - 1];
    }

    data[index] = value;
    ++current_size;
}

// Rimuove un elemento dalla posizione specificata
void DynamicArray::remove_at(std::size_t index) {

    if (index >= current_size) {
        throw std::out_of_range(
            "DynamicArray removal index out of range."
        );
    }

    for (std::size_t i = index; i < current_size - 1; ++i) {
        data[i] = data[i + 1];
    }

    --current_size;
}

// Restituisce il numero di elementi presenti
std::size_t DynamicArray::size() const noexcept {
    return current_size;
}

// Restituisce la capacità attualmente allocata
std::size_t DynamicArray::capacity() const noexcept {
    return current_capacity;
}

// Verifica se l'array è vuoto
bool DynamicArray::empty() const noexcept {
    return current_size == 0;
}

// Rimuove tutti gli elementi dall'array
void DynamicArray::clear() noexcept {
    current_size = 0;
}

// Restituisce un riferimento modificabile all'elemento
int& DynamicArray::at(std::size_t index) {

    if (index >= current_size) {
        throw std::out_of_range(
            "DynamicArray index out of range."
        );
    }

    return data[index];
}

// Restituisce un riferimento costante all'elemento
const int& DynamicArray::at(std::size_t index) const {

    if (index >= current_size) {
        throw std::out_of_range(
            "DynamicArray index out of range."
        );
    }

    return data[index];
}

// Operatore [] modificabile
int& DynamicArray::operator[](std::size_t index) {
    return at(index);
}

// Operatore [] costante
const int& DynamicArray::operator[](std::size_t index) const {
    return at(index);
}

// Restituisce l'iteratore al primo elemento
DynamicArray::iterator DynamicArray::begin() noexcept {
    return data.get();
}

// Restituisce l'iteratore alla posizione successiva all'ultimo elemento
DynamicArray::iterator DynamicArray::end() noexcept {

    if (current_size == 0) {
        return data.get();
    }

    return data.get() + current_size;
}

// Restituisce l'iteratore costante al primo elemento
DynamicArray::const_iterator DynamicArray::begin() const noexcept {
    return data.get();
}

// Restituisce l'iteratore costante alla posizione successiva all'ultimo
DynamicArray::const_iterator DynamicArray::end() const noexcept {

    if (current_size == 0) {
        return data.get();
    }

    return data.get() + current_size;
}

// Restituisce l'iteratore costante al primo elemento
DynamicArray::const_iterator DynamicArray::cbegin() const noexcept {
    return data.get();
}

// Restituisce l'iteratore costante alla posizione successiva all'ultimo
DynamicArray::const_iterator DynamicArray::cend() const noexcept {

    if (current_size == 0) {
        return data.get();
    }

    return data.get() + current_size;
}
