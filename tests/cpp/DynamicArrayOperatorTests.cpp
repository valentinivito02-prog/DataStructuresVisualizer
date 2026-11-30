
#include "DynamicArray.hpp"

#include <cassert>
#include <iostream>
#include <stdexcept>

// Verifica la lettura e modifica tramite operator[]
void test_operator_access_and_modification() {

    DynamicArray numbers;

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);

    // Lettura
    assert(numbers[0] == 10);
    assert(numbers[1] == 20);
    assert(numbers[2] == 30);

    // Modifica
    numbers[1] = 99;

    assert(numbers[1] == 99);

    std::cout << "[PASS] Operator access and modification\n";
}

// Verifica l'accesso tramite un riferimento costante
void test_operator_const_access() {

    DynamicArray numbers;

    numbers.push_back(10);
    numbers.push_back(20);
    numbers.push_back(30);

    const DynamicArray& constant_numbers = numbers;

    assert(constant_numbers[0] == 10);
    assert(constant_numbers[1] == 20);
    assert(constant_numbers[2] == 30);

    std::cout << "[PASS] Operator const access\n";
}

// Verifica un indice non valido
void test_operator_invalid_index() {

    DynamicArray numbers;

    numbers.push_back(10);
    numbers.push_back(20);

    bool exception_caught = false;

    try {
        numbers[5];
    }
    catch (const std::out_of_range&) {
        exception_caught = true;
    }

    assert(exception_caught);

    std::cout << "[PASS] Operator invalid index\n";
}

// Verifica un indice non valido su oggetto costante
void test_operator_const_invalid_index() {

    DynamicArray numbers;

    numbers.push_back(10);

    const DynamicArray& constant_numbers = numbers;

    bool exception_caught = false;

    try {
        constant_numbers[5];
    }
    catch (const std::out_of_range&) {
        exception_caught = true;
    }

    assert(exception_caught);

    std::cout << "[PASS] Operator const invalid index\n";
}

int main() {

    std::cout << "====================================\n";
    std::cout << "   DynamicArray Operator Tests\n";
    std::cout << "====================================\n\n";

    test_operator_access_and_modification();
    test_operator_const_access();
    test_operator_invalid_index();
    test_operator_const_invalid_index();

    std::cout << "\nAll operator tests completed successfully!\n";

    return 0;
}
