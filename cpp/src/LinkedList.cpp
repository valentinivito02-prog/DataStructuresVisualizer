
#include "LinkedList.hpp"

#include <stdexcept>
#include <utility>

// ============================================
// COSTRUTTORE DEL NODO
// ============================================

LinkedList::Node::Node(int value)
    : data(value),
      next(nullptr) {
}

// ============================================
// COSTRUTTORE DELLA LISTA
// ============================================

LinkedList::LinkedList()
    : head(nullptr),
      tail(nullptr),
      current_size(0) {
}

// ============================================
// COPY CONSTRUCTOR
// ============================================

LinkedList::LinkedList(const LinkedList& other)
    : head(nullptr),
      tail(nullptr),
      current_size(0) {

    const Node* current = other.head;

    try {

        while (current != nullptr) {

            push_back(current->data);

            current = current->next;
        }

    } catch (...) {

        clear();

        throw;
    }
}

// ============================================
// MOVE CONSTRUCTOR
// ============================================

LinkedList::LinkedList(LinkedList&& other) noexcept
    : head(other.head),
      tail(other.tail),
      current_size(other.current_size) {

    other.head = nullptr;
    other.tail = nullptr;
    other.current_size = 0;
}

// ============================================
// SWAP
// ============================================

void LinkedList::swap(LinkedList& other) noexcept {

    std::swap(head, other.head);
    std::swap(tail, other.tail);
    std::swap(current_size, other.current_size);
}

// ============================================
// COPY ASSIGNMENT OPERATOR
// ============================================

LinkedList& LinkedList::operator=(const LinkedList& other) {

    if (this != &other) {

        LinkedList temporary(other);

        swap(temporary);
    }

    return *this;
}

// ============================================
// MOVE ASSIGNMENT OPERATOR
// ============================================

LinkedList& LinkedList::operator=(LinkedList&& other) noexcept {

    if (this != &other) {

        clear();

        head = other.head;
        tail = other.tail;
        current_size = other.current_size;

        other.head = nullptr;
        other.tail = nullptr;
        other.current_size = 0;
    }

    return *this;
}

// ============================================
// DISTRUTTORE
// ============================================

LinkedList::~LinkedList() {
    clear();
}

// ============================================
// FUNZIONI DI SUPPORTO
// ============================================

LinkedList::Node* LinkedList::get_node(std::size_t index) {

    if (index >= current_size) {
        throw std::out_of_range(
            "LinkedList index out of range."
        );
    }

    Node* current = head;

    for (std::size_t i = 0; i < index; ++i) {
        current = current->next;
    }

    return current;
}

const LinkedList::Node* LinkedList::get_node(
    std::size_t index
) const {

    if (index >= current_size) {
        throw std::out_of_range(
            "LinkedList index out of range."
        );
    }

    const Node* current = head;

    for (std::size_t i = 0; i < index; ++i) {
        current = current->next;
    }

    return current;
}

// ============================================
// INSERIMENTO IN TESTA
// ============================================

void LinkedList::push_front(int value) {

    Node* new_node = new Node(value);

    new_node->next = head;
    head = new_node;

    if (tail == nullptr) {
        tail = new_node;
    }

    ++current_size;
}

// ============================================
// INSERIMENTO IN CODA
// ============================================

void LinkedList::push_back(int value) {

    Node* new_node = new Node(value);

    if (tail == nullptr) {

        head = new_node;
        tail = new_node;

    } else {

        tail->next = new_node;
        tail = new_node;
    }

    ++current_size;
}

// ============================================
// INSERIMENTO IN POSIZIONE SPECIFICA
// ============================================

void LinkedList::insert(std::size_t index, int value) {

    if (index > current_size) {
        throw std::out_of_range(
            "LinkedList insertion index out of range."
        );
    }

    if (index == 0) {
        push_front(value);
        return;
    }

    if (index == current_size) {
        push_back(value);
        return;
    }

    Node* previous = get_node(index - 1);

    Node* new_node = new Node(value);

    new_node->next = previous->next;
    previous->next = new_node;

    ++current_size;
}

// ============================================
// RIMOZIONE DALLA TESTA
// ============================================

void LinkedList::pop_front() {

    if (empty()) {
        throw std::out_of_range(
            "Cannot remove from an empty LinkedList."
        );
    }

    Node* node_to_delete = head;

    head = head->next;

    delete node_to_delete;

    --current_size;

    if (head == nullptr) {
        tail = nullptr;
    }
}

// ============================================
// RIMOZIONE DALLA CODA
// ============================================

void LinkedList::pop_back() {

    if (empty()) {
        throw std::out_of_range(
            "Cannot remove from an empty LinkedList."
        );
    }

    if (head == tail) {

        delete head;

        head = nullptr;
        tail = nullptr;

        --current_size;

        return;
    }

    Node* previous = head;

    while (previous->next != tail) {
        previous = previous->next;
    }

    delete tail;

    tail = previous;
    tail->next = nullptr;

    --current_size;
}

// ============================================
// RIMOZIONE IN POSIZIONE SPECIFICA
// ============================================

void LinkedList::remove_at(std::size_t index) {

    if (index >= current_size) {
        throw std::out_of_range(
            "LinkedList removal index out of range."
        );
    }

    if (index == 0) {
        pop_front();
        return;
    }

    if (index == current_size - 1) {
        pop_back();
        return;
    }

    Node* previous = get_node(index - 1);

    Node* node_to_delete = previous->next;

    previous->next = node_to_delete->next;

    delete node_to_delete;

    --current_size;
}

// ============================================
// RIMOZIONE DI UN VALORE
// ============================================

bool LinkedList::remove(int value) {

    if (empty()) {
        return false;
    }

    if (head->data == value) {
        pop_front();
        return true;
    }

    Node* previous = head;
    Node* current = head->next;

    while (current != nullptr) {

        if (current->data == value) {

            previous->next = current->next;

            if (current == tail) {
                tail = previous;
            }

            delete current;

            --current_size;

            return true;
        }

        previous = current;
        current = current->next;
    }

    return false;
}

// ============================================
// RICERCA DI UN VALORE
// ============================================

bool LinkedList::contains(int value) const {

    const Node* current = head;

    while (current != nullptr) {

        if (current->data == value) {
            return true;
        }

        current = current->next;
    }

    return false;
}

std::size_t LinkedList::find(int value) const {

    const Node* current = head;

    std::size_t index = 0;

    while (current != nullptr) {

        if (current->data == value) {
            return index;
        }

        current = current->next;

        ++index;
    }

    return current_size;
}

// ============================================
// ACCESSO AL PRIMO ELEMENTO
// ============================================

int& LinkedList::front() {

    if (empty()) {
        throw std::out_of_range(
            "Cannot access front of an empty LinkedList."
        );
    }

    return head->data;
}

const int& LinkedList::front() const {

    if (empty()) {
        throw std::out_of_range(
            "Cannot access front of an empty LinkedList."
        );
    }

    return head->data;
}

// ============================================
// ACCESSO ALL'ULTIMO ELEMENTO
// ============================================

int& LinkedList::back() {

    if (empty()) {
        throw std::out_of_range(
            "Cannot access back of an empty LinkedList."
        );
    }

    return tail->data;
}

const int& LinkedList::back() const {

    if (empty()) {
        throw std::out_of_range(
            "Cannot access back of an empty LinkedList."
        );
    }

    return tail->data;
}

// ============================================
// ACCESSO AGLI ELEMENTI TRAMITE INDICE
// ============================================

int& LinkedList::at(std::size_t index) {
    return get_node(index)->data;
}

const int& LinkedList::at(std::size_t index) const {
    return get_node(index)->data;
}

// ============================================
// INFORMAZIONI SULLA LISTA
// ============================================

std::size_t LinkedList::size() const noexcept {
    return current_size;
}

bool LinkedList::empty() const noexcept {
    return current_size == 0;
}

// ============================================
// CANCELLAZIONE DI TUTTI GLI ELEMENTI
// ============================================

void LinkedList::clear() noexcept {

    Node* current = head;

    while (current != nullptr) {

        Node* next_node = current->next;

        delete current;

        current = next_node;
    }

    head = nullptr;
    tail = nullptr;
    current_size = 0;
}
