import { test, expect, Page, Locator } from '@playwright/test';

test.describe('CodeStudio E2E Tests', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await page.goto('/studio');
    await page.waitForLoadState('networkidle');
  });

  test('should load CodeStudio', async () => {
    await expect(page.locator('[data-testid=\"code-studio\"]')).toBeVisible();
    await expect(page.locator('[data-testid=\"editor\"]')).toBeVisible();
    await expect(page.locator('[data-testid=\"timeline\"]')).toBeVisible();
    await expect(page.locator('[data-testid=\"visualization\"]')).toBeVisible();
  });

  test('should write code in editor', async () => {
    const editor = page.locator('[data-testid=\"editor\"]');
    
    // Click to focus editor
    await editor.click();
    
    // Type code
    const code = def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

print(quicksort([3, 6, 8, 10, 1, 2, 1]));
    
    await page.keyboard.type(code, { delay: 10 });
    
    // Verify code was entered
    await expect(editor).toContainText('quicksort');
    await expect(editor).toContainText('pivot');
  });

  test('should run execution', async () => {
    const editor = page.locator('[data-testid=\"editor\"]');
    await editor.click();
    await page.keyboard.type('print(\"Hello, AlgoVerse!\")', { delay: 10 });
    
    // Click run button
    await page.click('[data-testid=\"run-button\"]');
    
    // Wait for execution to complete
    await page.waitForSelector('[data-testid=\"execution-output\"]', { timeout: 10000 });
    
    // Verify output
    await expect(page.locator('[data-testid=\"execution-output\"]')).toContainText('Hello, AlgoVerse!');
    await expect(page.locator('[data-testid=\"execution-status\"]')).toContainText('Completed');
  });

  test('should visualize trace', async () => {
    const editor = page.locator('[data-testid=\"editor\"]');
    await editor.click();
    await page.keyboard.type(def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr

bubble_sort([5, 2, 8, 1, 9]), { delay: 10 });
    
    // Run execution
    await page.click('[data-testid=\"run-button\"]');
    await page.waitForSelector('[data-testid=\"execution-output\"]', { timeout: 10000 });
    
    // Verify visualization panel shows trace
    await expect(page.locator('[data-testid=\"visualization\"]')).toBeVisible();
    await expect(page.locator('[data-testid=\"trace-timeline\"]')).toBeVisible();
  });

  test('should step through timeline', async () => {
    const editor = page.locator('[data-testid=\"editor\"]');
    await editor.click();
    await page.keyboard.type(rr = [3, 1, 4, 1, 5]
for i in range(len(arr)):
    for j in range(len(arr) - 1):
        if arr[j] > arr[j + 1]:
            arr[j], arr[j + 1] = arr[j + 1], arr[j], { delay: 10 });
    
    await page.click('[data-testid=\"run-button\"]');
    await page.waitForSelector('[data-testid=\"execution-output\"]', { timeout: 10000 });
    
    // Step forward
    await page.click('[data-testid=\"step-forward-button\"]');
    await expect(page.locator('[data-testid=\"current-frame\"]')).toContainText('1');
    
    // Step forward again
    await page.click('[data-testid=\"step-forward-button\"]');
    await expect(page.locator('[data-testid=\"current-frame\"]')).toContainText('2');
    
    // Step backward
    await page.click('[data-testid=\"step-backward-button\"]');
    await expect(page.locator('[data-testid=\"current-frame\"]')).toContainText('1');
    
    // Jump to frame
    await page.fill('[data-testid=\"frame-input\"]', '5');
    await page.click('[data-testid=\"jump-to-frame-button\"]');
    await expect(page.locator('[data-testid=\"current-frame\"]')).toContainText('5');
  });

  test('should show variable values at each step', async () => {
    const editor = page.locator('[data-testid=\"editor\"]');
    await editor.click();
    await page.keyboard.type(x = 10
y = 20
z = x + y, { delay: 10 });
    
    await page.click('[data-testid=\"run-button\"]');
    await page.waitForSelector('[data-testid=\"execution-output\"]', { timeout: 10000 });
    
    // Step through and check variables
    await page.click('[data-testid=\"step-forward-button\"]');
    await expect(page.locator('[data-testid=\"variable-inspector\"]')).toContainText('x: 10');
    
    await page.click('[data-testid=\"step-forward-button\"]');
    await expect(page.locator('[data-testid=\"variable-inspector\"]')).toContainText('y: 20');
    
    await page.click('[data-testid=\"step-forward-button\"]');
    await expect(page.locator('[data-testid=\"variable-inspector\"]')).toContainText('z: 30');
  });

  test('should interact with AI Mentor', async () => {
    // Open mentor panel
    await page.click('[data-testid=\"mentor-tab\"]');
    await expect(page.locator('[data-testid=\"mentor-chat\"]')).toBeVisible();
    
    // Send message
    await page.fill('[data-testid=\"mentor-input\"]', 'How does quicksort work?');
    await page.click('[data-testid=\"mentor-send\"]');
    
    // Wait for response
    await page.waitForSelector('[data-testid=\"mentor-response\"]', { timeout: 15000 });
    
    // Verify response
    const response = page.locator('[data-testid=\"mentor-response\"]').last();
    await expect(response).toBeVisible();
    await expect(response).toContainText('quicksort');
  });

  test('should show syntax error in editor', async () => {
    const editor = page.locator('[data-testid=\"editor\"]');
    await editor.click();
    await page.keyboard.type('def foo(\n    return 1', { delay: 10 });
    
    await page.click('[data-testid=\"run-button\"]');
    await page.waitForSelector('[data-testid=\"error-panel\"]', { timeout: 5000 });
    
    await expect(page.locator('[data-testid=\"error-panel\"]')).toContainText('SyntaxError');
    await expect(page.locator('[data-testid=\"error-line\"]')).toContainText('1');
  });

  test('should handle runtime error', async () => {
    const editor = page.locator('[data-testid=\"editor\"]');
    await editor.click();
    await page.keyboard.type('x = 1 / 0', { delay: 10 });
    
    await page.click('[data-testid=\"run-button\"]');
    await page.waitForSelector('[data-testid=\"error-panel\"]', { timeout: 5000 });
    
    await expect(page.locator('[data-testid=\"error-panel\"]')).toContainText('ZeroDivisionError');
    await expect(page.locator('[data-testid=\"error-stack\"]')).toBeVisible();
  });

  test('should persist code across reloads', async () => {
    const editor = page.locator('[data-testid=\"editor\"]');
    await editor.click();
    await page.keyboard.type('print(\"persisted\")', { delay: 10 });
    
    // Reload page
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // Verify code persisted
    await expect(editor).toContainText('persisted');
  });

  test('should switch between files', async () => {
    // Create new file
    await page.click('[data-testid=\"new-file-button\"]');
    await page.fill('[data-testid=\"file-name-input\"]', 'test.py');
    await page.click('[data-testid=\"confirm-new-file\"]');
    
    // Switch to new file
    await page.click('[data-testid=\"tab-test.py\"]');
    await expect(page.locator('[data-testid=\"editor\"]')).toBeVisible();
    
    // Write in new file
    await page.keyboard.type('print(\"new file\")', { delay: 10 });
    
    // Switch back to main
    await page.click('[data-testid=\"tab-main.py\"]');
    await expect(page.locator('[data-testid=\"editor\"]')).toContainText('persisted');
  });
});

test.describe('CodeStudio - Visualization Tests', () => {
  test('should show array visualization for sorting', async ({ page }) => {
    await page.goto('/studio');
    await page.waitForLoadState('networkidle');
    
    const editor = page.locator('[data-testid=\"editor\"]');
    await editor.click();
    await page.keyboard.type(rr = [5, 2, 8, 1, 9]
for i in range(len(arr)):
    for j in range(len(arr) - 1):
        if arr[j] > arr[j + 1]:
            arr[j], arr[j + 1] = arr[j + 1], arr[j], { delay: 10 });
    
    await page.click('[data-testid=\"run-button\"]');
    await page.waitForSelector('[data-testid=\"execution-output\"]', { timeout: 10000 });
    
    // Check array visualization
    await expect(page.locator('[data-testid=\"array-visualization\"]')).toBeVisible();
    
    // Step through and verify highlights
    await page.click('[data-testid=\"step-forward-button\"]');
    const highlighted = page.locator('[data-testid=\"array-element\"][data-highlighted=\"true\"]');
    await expect(highlighted).toHaveCount.greaterThan(0);
  });

  test('should show graph visualization for graph algorithms', async ({ page }) => {
    await page.goto('/studio');
    await page.waitForLoadState('networkidle');
    
    const editor = page.locator('[data-testid=\"editor\"]');
    await editor.click();
    await page.keyboard.type(# Graph representation
graph = {
    'A': ['B', 'C'],
    'B': ['A', 'D', 'E'],
    'C': ['A', 'F'],
    'D': ['B'],
    'E': ['B', 'F'],
    'F': ['C', 'E']
}

def dfs(graph, start, visited=None):
    if visited is None:
        visited = set()
    visited.add(start)
    print(start)
    for neighbor in graph[start]:
        if neighbor not in visited:
            dfs(graph, neighbor, visited)

dfs(graph, 'A'), { delay: 10 });
    
    await page.click('[data-testid=\"run-button\"]');
    await page.waitForSelector('[data-testid=\"execution-output\"]', { timeout: 10000 });
    
    // Check graph visualization
    await expect(page.locator('[data-testid=\"graph-visualization\"]')).toBeVisible();
  });
});

test.describe('CodeStudio - Accessibility Tests', () => {
  test('should be keyboard navigable', async ({ page }) => {
    await page.goto('/studio');
    await page.waitForLoadState('networkidle');
    
    // Tab through main elements
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toBeVisible();
    
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toBeVisible();
  });

  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/studio');
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('[data-testid=\"run-button\"]')).toHaveAttribute('aria-label', 'Run code');
    await expect(page.locator('[data-testid=\"step-forward-button\"]')).toHaveAttribute('aria-label', 'Step forward');
    await expect(page.locator('[data-testid=\"editor\"]')).toHaveAttribute('role', 'textbox');
  });

  test('should announce execution status changes', async ({ page }) => {
    await page.goto('/studio');
    await page.waitForLoadState('networkidle');
    
    const editor = page.locator('[data-testid=\"editor\"]');
    await editor.click();
    await page.keyboard.type('print(\"test\")', { delay: 10 });
    
    const statusRegion = page.locator('[data-testid=\"status-announcer\"]');
    await expect(statusRegion).toHaveAttribute('aria-live', 'polite');
    
    await page.click('[data-testid=\"run-button\"]');
    await expect(statusRegion).toContainText('Running');
    await page.waitForSelector('[data-testid=\"execution-output\"]', { timeout: 10000 });
    await expect(statusRegion).toContainText('Completed');
  });
});
