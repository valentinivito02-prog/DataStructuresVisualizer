
cmake_minimum_required(VERSION 3.20)

project(DataStructuresVisualizer
    VERSION 1.0
    DESCRIPTION "Interactive Data Structures and Algorithms Visualizer"
    LANGUAGES CXX
)

# ============================================
# CONFIGURAZIONE GENERALE C++
# ============================================

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# Directory degli header
set(DSV_INCLUDE_DIR
    ${CMAKE_CURRENT_SOURCE_DIR}/cpp/include
)

# ============================================
# SORGENTI DELLE STRUTTURE DATI
# ============================================

set(DSV_DATA_STRUCTURES_SOURCES
    cpp/src/DynamicArray.cpp
    cpp/src/LinkedList.cpp
    cpp/src/Stack.cpp
    cpp/src/Queue.cpp
)

# ============================================
# CONFIGURAZIONE WEBASSEMBLY
# ============================================

if(EMSCRIPTEN)

    message(STATUS "Configurazione target WebAssembly")

    # ========================================
    # LIBRERIA CORE
    # ========================================

    add_library(dsv_core STATIC
        ${DSV_DATA_STRUCTURES_SOURCES}
    )

    target_include_directories(dsv_core PUBLIC
        ${DSV_INCLUDE_DIR}
    )

    # ========================================
    # MODULO WEBASSEMBLY CON EMBIND
    # ========================================

    add_executable(dsv_wasm
        cpp/src/wasm_bindings.cpp
    )

    target_include_directories(dsv_wasm PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    target_link_libraries(dsv_wasm PRIVATE
        dsv_core
    )

    set_target_properties(dsv_wasm PROPERTIES
        OUTPUT_NAME "dsv_engine"
        SUFFIX ".js"
    )

    # ========================================
    # OPZIONI DI LINKING WEBASSEMBLY
    # ========================================

    target_link_options(dsv_wasm PRIVATE
        --bind
        "-sWASM=1"
        "-sALLOW_MEMORY_GROWTH=1"
        "-sMODULARIZE=1"
        "-sEXPORT_NAME=createDsvModule"
    )

# ============================================
# CONFIGURAZIONE NATIVA
# ============================================

else()

    message(STATUS "Configurazione target nativi")

    # ========================================
    # ESEGUIBILE PRINCIPALE
    # ========================================

    add_executable(dsv_engine
        cpp/src/main.cpp
        cpp/src/DynamicArray.cpp
    )

    target_include_directories(dsv_engine PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    # ========================================
    # SISTEMA DI TEST
    # ========================================

    enable_testing()

    # ========================================
    # DYNAMIC ARRAY - TEST GENERALI
    # ========================================

    add_executable(dsv_tests
        tests/cpp/DynamicArrayTests.cpp
        cpp/src/DynamicArray.cpp
    )

    target_include_directories(dsv_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME DynamicArrayTests
        COMMAND dsv_tests
    )

    # ========================================
    # DYNAMIC ARRAY - TEST OPERATORI
    # ========================================

    add_executable(dsv_operator_tests
        tests/cpp/DynamicArrayOperatorTests.cpp
        cpp/src/DynamicArray.cpp
    )

    target_include_directories(dsv_operator_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME DynamicArrayOperatorTests
        COMMAND dsv_operator_tests
    )

    # ========================================
    # DYNAMIC ARRAY - TEST ITERATORI
    # ========================================

    add_executable(dsv_iterator_tests
        tests/cpp/DynamicArrayIteratorTests.cpp
        cpp/src/DynamicArray.cpp
    )

    target_include_directories(dsv_iterator_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME DynamicArrayIteratorTests
        COMMAND dsv_iterator_tests
    )

    # ========================================
    # LINKED LIST - TEST GENERALI
    # ========================================

    add_executable(dsv_linked_list_tests
        tests/cpp/LinkedListTests.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_linked_list_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME LinkedListTests
        COMMAND dsv_linked_list_tests
    )

    # ========================================
    # LINKED LIST - TEST CLEAR
    # ========================================

    add_executable(dsv_linked_list_clear_tests
        tests/cpp/LinkedListClearTests.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_linked_list_clear_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME LinkedListClearTests
        COMMAND dsv_linked_list_clear_tests
    )

    # ========================================
    # LINKED LIST - COPY CONSTRUCTOR
    # ========================================

    add_executable(dsv_linked_list_copy_constructor_tests
        tests/cpp/LinkedListCopyConstructorTests.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_linked_list_copy_constructor_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME LinkedListCopyConstructorTests
        COMMAND dsv_linked_list_copy_constructor_tests
    )

    # ========================================
    # LINKED LIST - COPY ASSIGNMENT
    # ========================================

    add_executable(dsv_linked_list_copy_assignment_tests
        tests/cpp/LinkedListCopyAssignmentTests.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_linked_list_copy_assignment_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME LinkedListCopyAssignmentTests
        COMMAND dsv_linked_list_copy_assignment_tests
    )

    # ========================================
    # LINKED LIST - MOVE CONSTRUCTOR
    # ========================================

    add_executable(dsv_linked_list_move_constructor_tests
        tests/cpp/LinkedListMoveConstructorTests.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_linked_list_move_constructor_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME LinkedListMoveConstructorTests
        COMMAND dsv_linked_list_move_constructor_tests
    )

    # ========================================
    # LINKED LIST - MOVE ASSIGNMENT
    # ========================================

    add_executable(dsv_linked_list_move_assignment_tests
        tests/cpp/LinkedListMoveAssignmentTests.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_linked_list_move_assignment_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME LinkedListMoveAssignmentTests
        COMMAND dsv_linked_list_move_assignment_tests
    )

    # ========================================
    # STACK - TEST GENERALI
    # ========================================

    add_executable(dsv_stack_tests
        tests/cpp/StackTests.cpp
        cpp/src/Stack.cpp
        cpp/src/DynamicArray.cpp
    )

    target_include_directories(dsv_stack_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME StackTests
        COMMAND dsv_stack_tests
    )

    # ========================================
    # STACK - COPY CONSTRUCTOR
    # ========================================

    add_executable(dsv_stack_copy_constructor_tests
        tests/cpp/StackCopyConstructorTests.cpp
        cpp/src/Stack.cpp
        cpp/src/DynamicArray.cpp
    )

    target_include_directories(dsv_stack_copy_constructor_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME StackCopyConstructorTests
        COMMAND dsv_stack_copy_constructor_tests
    )

    # ========================================
    # STACK - COPY ASSIGNMENT
    # ========================================

    add_executable(dsv_stack_copy_assignment_tests
        tests/cpp/StackCopyAssignmentTests.cpp
        cpp/src/Stack.cpp
        cpp/src/DynamicArray.cpp
    )

    target_include_directories(dsv_stack_copy_assignment_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME StackCopyAssignmentTests
        COMMAND dsv_stack_copy_assignment_tests
    )

    # ========================================
    # STACK - MOVE CONSTRUCTOR
    # ========================================

    add_executable(dsv_stack_move_constructor_tests
        tests/cpp/StackMoveConstructorTests.cpp
        cpp/src/Stack.cpp
        cpp/src/DynamicArray.cpp
    )

    target_include_directories(dsv_stack_move_constructor_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME StackMoveConstructorTests
        COMMAND dsv_stack_move_constructor_tests
    )

    # ========================================
    # STACK - MOVE ASSIGNMENT
    # ========================================

    add_executable(dsv_stack_move_assignment_tests
        tests/cpp/StackMoveAssignmentTests.cpp
        cpp/src/Stack.cpp
        cpp/src/DynamicArray.cpp
    )

    target_include_directories(dsv_stack_move_assignment_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME StackMoveAssignmentTests
        COMMAND dsv_stack_move_assignment_tests
    )

    # ========================================
    # QUEUE - TEST GENERALI
    # ========================================

    add_executable(dsv_queue_tests
        tests/cpp/QueueTests.cpp
        cpp/src/Queue.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_queue_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME QueueTests
        COMMAND dsv_queue_tests
    )

    # ========================================
    # QUEUE - COPY CONSTRUCTOR
    # ========================================

    add_executable(dsv_queue_copy_constructor_tests
        tests/cpp/QueueCopyConstructorTests.cpp
        cpp/src/Queue.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_queue_copy_constructor_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME QueueCopyConstructorTests
        COMMAND dsv_queue_copy_constructor_tests
    )

    # ========================================
    # QUEUE - COPY ASSIGNMENT
    # ========================================

    add_executable(dsv_queue_copy_assignment_tests
        tests/cpp/QueueCopyAssignmentTests.cpp
        cpp/src/Queue.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_queue_copy_assignment_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME QueueCopyAssignmentTests
        COMMAND dsv_queue_copy_assignment_tests
    )

    # ========================================
    # QUEUE - MOVE CONSTRUCTOR
    # ========================================

    add_executable(dsv_queue_move_constructor_tests
        tests/cpp/QueueMoveConstructorTests.cpp
        cpp/src/Queue.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_queue_move_constructor_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME QueueMoveConstructorTests
        COMMAND dsv_queue_move_constructor_tests
    )

    # ========================================
    # QUEUE - MOVE ASSIGNMENT
    # ========================================

    add_executable(dsv_queue_move_assignment_tests
        tests/cpp/QueueMoveAssignmentTests.cpp
        cpp/src/Queue.cpp
        cpp/src/LinkedList.cpp
    )

    target_include_directories(dsv_queue_move_assignment_tests PRIVATE
        ${DSV_INCLUDE_DIR}
    )

    add_test(
        NAME QueueMoveAssignmentTests
        COMMAND dsv_queue_move_assignment_tests
    )

endif()
