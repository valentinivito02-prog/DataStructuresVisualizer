
#ifndef LINKED_LIST_HPP
#define LINKED_LIST_HPP

#include <cstddef>

// Lista concatenata semplice
class LinkedList {

private:

    // Struttura interna di un nodo
    struct Node {
        int data;
        Node* next;

        explicit Node(int value);
    };

    // Puntatori al primo e all'ultimo nodo
    Node* head;
    Node* tail;

    // Numero di elementi presenti
    std::size_t current_size;

    // Funzioni di supporto interne
    Node* get_node(std::size_t index);
    const Node* get_node(std::size_t index) const;
    void swap(LinkedList& other) noexcept;

public:

    // Costruttore
    LinkedList();

    // Rule of Five

    // Copy Constructor
    LinkedList(const LinkedList& other);

    // Copy Assignment Operator
    LinkedList& operator=(const LinkedList& other);

    // Move Constructor
    LinkedList(LinkedList&& other) noexcept;

    // Move Assignment Operator
    LinkedList& operator=(LinkedList&& other) noexcept;

    // Destructor
    ~LinkedList();

    // Inserimento degli elementi

    void push_front(int value);
    void push_back(int value);

    void insert(std::size_t index, int value);

    // Rimozione degli elementi

    void pop_front();
    void pop_back();

    void remove_at(std::size_t index);
    bool remove(int value);

    // Ricerca degli elementi

    bool contains(int value) const;
    std::size_t find(int value) const;

    // Accesso agli elementi

    int& at(std::size_t index);
    const int& at(std::size_t index) const;

    int& front();
    const int& front() const;

    int& back();
    const int& back() const;

    // Informazioni sulla struttura

    std::size_t size() const noexcept;
    bool empty() const noexcept;

    // Svuotamento della lista

    void clear() noexcept;
};

#endif
