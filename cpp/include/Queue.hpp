
#ifndef QUEUE_HPP
#define QUEUE_HPP

#include "LinkedList.hpp"

class Queue {

private:

    // Struttura dati utilizzata internamente
    LinkedList data;

public:

    // ========================================
    // COSTRUTTORI E DISTRUTTORE
    // ========================================

    Queue();

    Queue(const Queue& other);
    Queue& operator=(const Queue& other);

    Queue(Queue&& other) noexcept;
    Queue& operator=(Queue&& other) noexcept;

    ~Queue() = default;

    // ========================================
    // OPERAZIONI PRINCIPALI
    // ========================================

    void enqueue(int value);

    void dequeue();

    int& front();
    const int& front() const;

    // ========================================
    // INFORMAZIONI SULLA QUEUE
    // ========================================

    std::size_t size() const noexcept;

    bool empty() const noexcept;

    // ========================================
    // CANCELLAZIONE
    // ========================================

    void clear() noexcept;
};

#endif
