
#include "DynamicArray.hpp"

#include <algorithm>
#include <cassert>
#include <iostream>
#include <utility>

// Verifica il range-based for
void test_range_based_iteration() {

    DynamicArray numbers;

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);

    int expected[] = {10, 20, 30};
    std::size_t index = 0;

    for (int value : numbers) {
        assert(value == expected[index]);
        ++index;
    }

    assert(index == numbers.size());

    std::cout << "[PASS] Range-based iteration\n";
}

// Verifica la modifica tramite iteratore
void test_iterator_modification() {

    DynamicArray numbers;

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);

    for (DynamicArray::iterator it = numbers.begin();
         it != numbers.end();
         ++it) {

        *it *= 2;
    }

    assert(numbers[0] == 20);
    assert(numbers[1] == 40);
    assert(numbers[2] == 60);

    std::cout << "[PASS] Iterator modification\n";
}

// Verifica l'iterazione su un oggetto costante
void test_const_iteration() {

    DynamicArray numbers;

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);

    const DynamicArray& constant_numbers = numbers;

    int expected[] = {10, 20, 30};
    std::size_t index = 0;

    for (DynamicArray::const_iterator it = constant_numbers.begin();
         it != constant_numbers.end();
         ++it) {

        assert(*it == expected[index]);
        ++index;
    }

    assert(index == constant_numbers.size());

    std::cout << "[PASS] Const iteration\n";
}

// Verifica cbegin() e cend()
void test_cbegin_cend() {

    DynamicArray numbers;

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);

    std::size_t sum = 0;

    for (auto it = numbers.cbegin(); it != numbers.cend(); ++it) {
        sum += static_cast<std::size_t>(*it);
    }

    assert(sum == 60);

    std::cout << "[PASS] Cbegin and cend\n";
}

// Verifica la compatibilità con std::sort
void test_std_sort() {

    DynamicArray numbers;

    numbers.push_back(40);
    numbers.push_back(10);
    numbers.push_back(30);
    numbers.push_back(20);

    std::sort(numbers.begin(), numbers.end());

    assert(numbers[0] == 10);
    assert(numbers[1] == 20);
    assert(numbers[2] == 30);
    assert(numbers[3] == 40);

    std::cout << "[PASS] Standard sort\n";
}

// Verifica gli iteratori su un array vuoto
void test_empty_array_iterators() {

    DynamicArray numbers;

    assert(numbers.begin() == numbers.end());
    assert(numbers.cbegin() == numbers.cend());

    std::size_t count = 0;

    for (int value : numbers) {
        (void)value;
        ++count;
    }

    assert(count == 0);

    std::cout << "[PASS] Empty array iterators\n";
}

// Verifica gli iteratori dopo uno spostamento
void test_iterators_after_move() {

    DynamicArray original;

    original.push_back(10);
    original.push_back(20);

    DynamicArray destination(std::move(original));

    assert(original.begin() == original.end());
    assert(original.cbegin() == original.cend());

    assert(*destination.begin() == 10);
    assert(*(destination.end() - 1) == 20);

    std::cout << "[PASS] Iterators after move\n";
}

// Punto di ingresso dei test
int main() {

    std::cout << "====================================\n";
    std::cout << "   DynamicArray Iterator Tests\n";
    std::cout << "====================================\n\n";

    test_range_based_iteration();
    test_iterator_modification();
    test_const_iteration();
    test_cbegin_cend();
    test_std_sort();
    test_empty_array_iterators();
    test_iterators_after_move();

    std::cout << "\nAll iterator tests completed successfully!\n";

    return 0;
}
