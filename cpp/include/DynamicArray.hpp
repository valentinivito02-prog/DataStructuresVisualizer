
#ifndef DYNAMIC_ARRAY_HPP
#define DYNAMIC_ARRAY_HPP

#include <cstddef>
#include <memory>

class DynamicArray {
public:
    // Tipi degli iteratori
    using iterator = int*;
    using const_iterator = const int*;

private:
    std::unique_ptr<int[]> data;
    std::size_t current_size;
    std::size_t current_capacity;

    void resize(std::size_t new_capacity);

public:
    // Costruttore
    explicit DynamicArray(std::size_t initial_capacity = 4);

    // Rule of Five
    DynamicArray(const DynamicArray& other);
    DynamicArray& operator=(const DynamicArray& other);

    DynamicArray(DynamicArray&& other) noexcept;
    DynamicArray& operator=(DynamicArray&& other) noexcept;

    ~DynamicArray() = default;

    // Modifica della struttura
    void push_back(int value);
    void insert(std::size_t index, int value);
    void remove_at(std::size_t index);

    // Accesso agli elementi
    int& at(std::size_t index);
    const int& at(std::size_t index) const;

    int& operator[](std::size_t index);
    const int& operator[](std::size_t index) const;

    // Iteratori modificabili
    iterator begin() noexcept;
    iterator end() noexcept;

    // Iteratori costanti
    const_iterator begin() const noexcept;
    const_iterator end() const noexcept;

    // Iteratori esplicitamente costanti
    const_iterator cbegin() const noexcept;
    const_iterator cend() const noexcept;

    // Informazioni sulla struttura
    std::size_t size() const noexcept;
    std::size_t capacity() const noexcept;
    bool empty() const noexcept;

    // Svuotamento della struttura
    void clear() noexcept;
};

#endif
