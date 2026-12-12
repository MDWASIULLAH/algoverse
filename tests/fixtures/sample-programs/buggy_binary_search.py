def binary_search_buggy(arr, target):
    \"\"\"
    Buggy Binary Search - has off-by-one error
    Bug: while left < right should be while left <= right
    \"\"\"
    left = 0
    right = len(arr) - 1
    
    while left < right:  # BUG: should be left <= right
        mid = (left + right) // 2
        
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    
    return -1


def binary_search_fixed(arr, target):
    \"\"\"
    Fixed Binary Search
    \"\"\"
    left = 0
    right = len(arr) - 1
    
    while left <= right:  # FIXED
        mid = (left + right) // 2
        
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    
    return -1


# Test cases to demonstrate the bug
if __name__ == \"__main__\":
    arr = [1, 3, 5, 7, 9, 11]
    
    # This will fail with buggy version (target is last element)
    test_targets = [1, 5, 11]
    
    print(\"Buggy version:\")
    for target in test_targets:
        result = binary_search_buggy(arr, target)
        print(f\"  Search {target}: index {result} (expected {arr.index(target) if target in arr else -1})\")
    
    print(\"\\nFixed version:\")
    for target in test_targets:
        result = binary_search_fixed(arr, target)
        print(f\"  Search {target}: index {result} (expected {arr.index(target) if target in arr else -1})\")
