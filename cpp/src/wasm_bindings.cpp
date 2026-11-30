
#include "DynamicArray.hpp"
#include "LinkedList.hpp"
#include "Stack.hpp"
#include "Queue.hpp"

#include <emscripten/bind.h>

#include <algorithm>
#include <cstddef>
#include <vector>

// ============================================
// CONVERSIONE VECTOR -> JAVASCRIPT ARRAY
// ============================================

emscripten::val vectorToJsArray(const std::vector<int>& values) {

    emscripten::val result = emscripten::val::array();

    for (std::size_t i = 0; i < values.size(); ++i) {
        result.set(i, values[i]);
    }

    return result;
}

// ============================================
// DYNAMIC ARRAY - FUNZIONI DI SUPPORTO
// ============================================

int getDynamicArrayValue(
    const DynamicArray& array,
    std::size_t index
) {
    return array.at(index);
}

void setDynamicArrayValue(
    DynamicArray& array,
    std::size_t index,
    int value
) {
    array.at(index) = value;
}

emscripten::val dynamicArrayToJsArray(
    const DynamicArray& array
) {

    std::vector<int> values;

    values.reserve(array.size());

    for (std::size_t i = 0; i < array.size(); ++i) {
        values.push_back(array.at(i));
    }

    return vectorToJsArray(values);
}

// ============================================
// LINKED LIST - FUNZIONI DI SUPPORTO
// ============================================

int getLinkedListValue(
    const LinkedList& list,
    std::size_t index
) {
    return list.at(index);
}

emscripten::val linkedListToJsArray(
    const LinkedList& list
) {

    std::vector<int> values;

    values.reserve(list.size());

    for (std::size_t i = 0; i < list.size(); ++i) {
        values.push_back(list.at(i));
    }

    return vectorToJsArray(values);
}

// ============================================
// STACK - FUNZIONI DI SUPPORTO
// ============================================

int getStackTop(const Stack& stack) {
    return stack.top();
}

emscripten::val stackToJsArray(const Stack& stack) {

    Stack temporary(stack);

    std::vector<int> values;

    values.reserve(temporary.size());

    while (!temporary.empty()) {

        values.push_back(temporary.top());

        temporary.pop();
    }

    std::reverse(values.begin(), values.end());

    return vectorToJsArray(values);
}

// ============================================
// QUEUE - FUNZIONI DI SUPPORTO
// ============================================

int getQueueFront(const Queue& queue) {
    return queue.front();
}

emscripten::val queueToJsArray(const Queue& queue) {

    Queue temporary(queue);

    std::vector<int> values;

    values.reserve(temporary.size());

    while (!temporary.empty()) {

        values.push_back(temporary.front());

        temporary.dequeue();
    }

    return vectorToJsArray(values);
}

// ============================================
// REGISTRAZIONE CLASSI EMBIND
// ============================================

EMSCRIPTEN_BINDINGS(data_structures_visualizer) {

    // ========================================
    // DYNAMIC ARRAY
    // ========================================

    emscripten::class_<DynamicArray>("DynamicArray")

        .constructor<std::size_t>()

        .function("pushBack", &DynamicArray::push_back)
        .function("insert", &DynamicArray::insert)
        .function("removeAt", &DynamicArray::remove_at)

        .function("get", &getDynamicArrayValue)
        .function("set", &setDynamicArrayValue)

        .function("size", &DynamicArray::size)
        .function("capacity", &DynamicArray::capacity)
        .function("isEmpty", &DynamicArray::empty)

        .function("clear", &DynamicArray::clear)

        .function("toArray", &dynamicArrayToJsArray);


    // ========================================
    // LINKED LIST
    // ========================================

    emscripten::class_<LinkedList>("LinkedList")

        .constructor<>()

        .function("pushFront", &LinkedList::push_front)
        .function("pushBack", &LinkedList::push_back)
        .function("insert", &LinkedList::insert)

        .function("popFront", &LinkedList::pop_front)
        .function("popBack", &LinkedList::pop_back)

        .function("removeAt", &LinkedList::remove_at)
        .function("remove", &LinkedList::remove)

        .function("contains", &LinkedList::contains)
        .function("find", &LinkedList::find)

        .function("get", &getLinkedListValue)

        .function("size", &LinkedList::size)
        .function("isEmpty", &LinkedList::empty)

        .function("clear", &LinkedList::clear)

        .function("toArray", &linkedListToJsArray);


    // ========================================
    // STACK
    // ========================================

    emscripten::class_<Stack>("Stack")

        .constructor<>()

        .function("push", &Stack::push)
        .function("pop", &Stack::pop)

        .function("top", &getStackTop)

        .function("size", &Stack::size)
        .function("isEmpty", &Stack::empty)

        .function("clear", &Stack::clear)

        .function("toArray", &stackToJsArray);


    // ========================================
    // QUEUE
    // ========================================

    emscripten::class_<Queue>("Queue")

        .constructor<>()

        .function("enqueue", &Queue::enqueue)
        .function("dequeue", &Queue::dequeue)

        .function("front", &getQueueFront)

        .function("size", &Queue::size)
        .function("isEmpty", &Queue::empty)

        .function("clear", &Queue::clear)

        .function("toArray", &queueToJsArray);
}
