def fibonacci(n, memo={}):
    \"\"\"
    Recursive Fibonacci with Memoization
    Time Complexity: O(n) with memoization
    Space Complexity: O(n)
    \"\"\"
    if n in memo:
        return memo[n]
    if n <= 1:
        return n
    memo[n] = fibonacci(n - 1, memo) + fibonacci(n - 2, memo)
    return memo[n]


def fibonacci_naive(n):
    \"\"\"
    Naive Recursive Fibonacci (exponential)
    Time Complexity: O(2^n)
    Space Complexity: O(n)
    \"\"\"
    if n <= 1:
        return n
    return fibonacci_naive(n - 1) + fibonacci_naive(n - 2)


# Test
if __name__ == \"__main__\":
    print(\"Fibonacci with memoization:\")
    for i in range(10):
        print(f\"F({i}) = {fibonacci(i)}\")
    
    print(\"\\nNaive Fibonacci (first 10):\")
    for i in range(10):
        print(f\"F({i}) = {fibonacci_naive(i)}\")
