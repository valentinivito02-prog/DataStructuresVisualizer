
#include "LinkedList.hpp"

#include <cassert>
#include <iostream>
#include <stdexcept>

// ============================================
// TEST PUSH FRONT
// ============================================

void test_push_front() {

    LinkedList list;

    list.push_front(10);
    list.push_front(20);
    list.push_front(30);

    assert(list.at(0) == 30);
    assert(list.at(1) == 20);
    assert(list.at(2) == 10);
    assert(list.size() == 3);
}

// ============================================
// TEST PUSH BACK
// ============================================

void test_push_back() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    assert(list.at(0) == 10);
    assert(list.at(1) == 20);
    assert(list.at(2) == 30);
    assert(list.size() == 3);
}

// ============================================
// TEST INSERT
// ============================================

void test_insert_middle() {

    LinkedList list;

    list.push_back(10);
    list.push_back(30);
    list.insert(1, 20);

    assert(list.at(0) == 10);
    assert(list.at(1) == 20);
    assert(list.at(2) == 30);
    assert(list.size() == 3);
}

void test_insert_empty_list() {

    LinkedList list;

    list.insert(0, 10);

    assert(list.at(0) == 10);
    assert(list.size() == 1);
}

void test_insert_at_end() {

    LinkedList list;

    list.push_back(10);
    list.insert(1, 20);

    assert(list.at(0) == 10);
    assert(list.at(1) == 20);
    assert(list.size() == 2);
}

void test_insert_invalid_index() {

    LinkedList list;

    bool exception_thrown = false;

    try {
        list.insert(1, 10);
    }
    catch (const std::out_of_range&) {
        exception_thrown = true;
    }

    assert(exception_thrown);
}

// ============================================
// TEST POP FRONT
// ============================================

void test_pop_front() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    list.pop_front();

    assert(list.at(0) == 20);
    assert(list.at(1) == 30);
    assert(list.size() == 2);
}

void test_pop_front_single_element() {

    LinkedList list;

    list.push_back(10);
    list.pop_front();

    assert(list.empty());
    assert(list.size() == 0);
}

void test_pop_front_empty_list() {

    LinkedList list;

    bool exception_thrown = false;

    try {
        list.pop_front();
    }
    catch (const std::out_of_range&) {
        exception_thrown = true;
    }

    assert(exception_thrown);
}

// ============================================
// TEST POP BACK
// ============================================

void test_pop_back() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    list.pop_back();

    assert(list.at(0) == 10);
    assert(list.at(1) == 20);
    assert(list.size() == 2);
}

void test_pop_back_single_element() {

    LinkedList list;

    list.push_back(10);
    list.pop_back();

    assert(list.empty());
    assert(list.size() == 0);
}

void test_pop_back_empty_list() {

    LinkedList list;

    bool exception_thrown = false;

    try {
        list.pop_back();
    }
    catch (const std::out_of_range&) {
        exception_thrown = true;
    }

    assert(exception_thrown);
}

// ============================================
// TEST REMOVE AT
// ============================================

void test_remove_at_middle() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    list.remove_at(1);

    assert(list.at(0) == 10);
    assert(list.at(1) == 30);
    assert(list.size() == 2);
}

void test_remove_at_first_element() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    list.remove_at(0);

    assert(list.at(0) == 20);
    assert(list.size() == 1);
}

void test_remove_at_last_element() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    list.remove_at(1);

    assert(list.at(0) == 10);
    assert(list.size() == 1);
}

void test_remove_at_single_element() {

    LinkedList list;

    list.push_back(10);
    list.remove_at(0);

    assert(list.empty());
    assert(list.size() == 0);
}

void test_remove_at_invalid_index() {

    LinkedList list;

    list.push_back(10);

    bool exception_thrown = false;

    try {
        list.remove_at(1);
    }
    catch (const std::out_of_range&) {
        exception_thrown = true;
    }

    assert(exception_thrown);
}

void test_remove_at_empty_list() {

    LinkedList list;

    bool exception_thrown = false;

    try {
        list.remove_at(0);
    }
    catch (const std::out_of_range&) {
        exception_thrown = true;
    }

    assert(exception_thrown);
}

// ============================================
// TEST REMOVE VALUE
// ============================================

void test_remove_existing_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    bool removed = list.remove(20);

    assert(removed);
    assert(list.at(0) == 10);
    assert(list.at(1) == 30);
    assert(list.size() == 2);
}

void test_remove_first_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    bool removed = list.remove(10);

    assert(removed);
    assert(list.at(0) == 20);
    assert(list.size() == 1);
}

void test_remove_last_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    bool removed = list.remove(20);

    assert(removed);
    assert(list.at(0) == 10);
    assert(list.size() == 1);
}

void test_remove_single_element() {

    LinkedList list;

    list.push_back(10);

    bool removed = list.remove(10);

    assert(removed);
    assert(list.empty());
    assert(list.size() == 0);
}

void test_remove_non_existing_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    bool removed = list.remove(30);

    assert(!removed);
    assert(list.size() == 2);
}

void test_remove_from_empty_list() {

    LinkedList list;

    bool removed = list.remove(10);

    assert(!removed);
    assert(list.empty());
}

void test_remove_first_occurrence() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(10);

    bool removed = list.remove(10);

    assert(removed);
    assert(list.size() == 2);
    assert(list.at(0) == 20);
    assert(list.at(1) == 10);
}

// ============================================
// TEST CONTAINS
// ============================================

void test_contains_existing_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    assert(list.contains(20));
}

void test_contains_first_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    assert(list.contains(10));
}

void test_contains_last_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    assert(list.contains(20));
}

void test_contains_non_existing_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    assert(!list.contains(30));
}

void test_contains_empty_list() {

    LinkedList list;

    assert(!list.contains(10));
}

// ============================================
// TEST FIND
// ============================================

void test_find_existing_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    assert(list.find(20) == 1);
}

void test_find_first_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    assert(list.find(10) == 0);
}

void test_find_last_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    assert(list.find(30) == 2);
}

void test_find_non_existing_value() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    assert(list.find(30) == list.size());
}

void test_find_empty_list() {

    LinkedList list;

    assert(list.find(10) == 0);
}

void test_find_first_occurrence() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(10);

    assert(list.find(10) == 0);
}

// ============================================
// TEST FRONT
// ============================================

void test_front() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    assert(list.front() == 10);
}

void test_front_modification() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    list.front() = 99;

    assert(list.at(0) == 99);
}

void test_front_empty_list() {

    LinkedList list;

    bool exception_thrown = false;

    try {
        list.front();
    }
    catch (const std::out_of_range&) {
        exception_thrown = true;
    }

    assert(exception_thrown);
}

void test_front_const() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    const LinkedList& const_list = list;

    assert(const_list.front() == 10);
}

// ============================================
// TEST BACK
// ============================================

void test_back() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);
    list.push_back(30);

    assert(list.back() == 30);
}

void test_back_modification() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    list.back() = 99;

    assert(list.at(1) == 99);
}

void test_back_empty_list() {

    LinkedList list;

    bool exception_thrown = false;

    try {
        list.back();
    }
    catch (const std::out_of_range&) {
        exception_thrown = true;
    }

    assert(exception_thrown);
}

void test_back_const() {

    LinkedList list;

    list.push_back(10);
    list.push_back(20);

    const LinkedList& const_list = list;

    assert(const_list.back() == 20);
}

// ============================================
// MAIN
// ============================================

int main() {

    test_push_front();
    test_push_back();

    test_insert_middle();
    test_insert_empty_list();
    test_insert_at_end();
    test_insert_invalid_index();

    test_pop_front();
    test_pop_front_single_element();
    test_pop_front_empty_list();

    test_pop_back();
    test_pop_back_single_element();
    test_pop_back_empty_list();

    test_remove_at_middle();
    test_remove_at_first_element();
    test_remove_at_last_element();
    test_remove_at_single_element();
    test_remove_at_invalid_index();
    test_remove_at_empty_list();

    test_remove_existing_value();
    test_remove_first_value();
    test_remove_last_value();
    test_remove_single_element();
    test_remove_non_existing_value();
    test_remove_from_empty_list();
    test_remove_first_occurrence();

    test_contains_existing_value();
    test_contains_first_value();
    test_contains_last_value();
    test_contains_non_existing_value();
    test_contains_empty_list();

    test_find_existing_value();
    test_find_first_value();
    test_find_last_value();
    test_find_non_existing_value();
    test_find_empty_list();
    test_find_first_occurrence();

    test_front();
    test_front_modification();
    test_front_empty_list();
    test_front_const();

    test_back();
    test_back_modification();
    test_back_empty_list();
    test_back_const();

    std::cout << "All LinkedList tests passed!"
              << std::endl;

    return 0;
}
