
#ifndef STACK_HPP
#define STACK_HPP

#include "DynamicArray.hpp"

class Stack {

private:

    // Struttura dati utilizzata internamente
    DynamicArray data;

public:

    // ========================================
    // COSTRUTTORI E DISTRUTTORE
    // ========================================

    Stack();

    Stack(const Stack& other);
    Stack& operator=(const Stack& other);

    Stack(Stack&& other) noexcept;
    Stack& operator=(Stack&& other) noexcept;

    ~Stack() = default;

    // ========================================
    // OPERAZIONI PRINCIPALI
    // ========================================

    void push(int value);

    void pop();

    int& top();
    const int& top() const;

    // ========================================
    // INFORMAZIONI SULLO STACK
    // ========================================

    std::size_t size() const noexcept;

    bool empty() const noexcept;

    // ========================================
    // CANCELLAZIONE
    // ========================================

    void clear() noexcept;
};

#endif
