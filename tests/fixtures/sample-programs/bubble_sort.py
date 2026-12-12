def bubble_sort(arr):
    \"\"\"
    Bubble Sort Implementation
    Time Complexity: O(n^2)
    Space Complexity: O(1)
    \"\"\"
    n = len(arr)
    for i in range(n):
        # Flag to optimize - if no swaps, array is sorted
        swapped = False
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr


# Test
if __name__ == \"__main__\":
    test_cases = [
        [64, 34, 25, 12, 22, 11, 90],
        [5, 4, 3, 2, 1],
        [1, 2, 3, 4, 5],
        [1],
        [],
        [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5]
    ]
    
    for arr in test_cases:
        sorted_arr = bubble_sort(arr.copy())
        print(f\"Original: {arr}\")
        print(f\"Sorted:   {sorted_arr}\")
        print()
