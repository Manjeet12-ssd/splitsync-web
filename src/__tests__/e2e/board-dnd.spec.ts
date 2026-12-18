import { expect, test } from '@playwright/test';

test.describe('SplitSync Kanban Drag & Offline Queue Flow', () => {
  test('moves a task card across columns and queues offline mutations', async ({ page }) => {
    await page.goto('/board');

    const card = page.getByTestId('task-card-SS-106');
    const targetColumn = page.getByTestId('column-in_progress');
    await expect(card).toBeVisible();

    // Switch to simulated offline mode
    await page.getByTestId('network-toggle-btn').click();
    await expect(page.getByTestId('network-toggle-btn')).toContainText('Offline');

    // Drag task card from Todo to In Progress
    await card.dragTo(targetColumn);
    await expect(targetColumn.getByTestId('task-card-SS-106')).toBeVisible();

    // Mutation should be queued in IndexedDB
    await expect(page.getByTestId('sync-queue-btn')).toContainText('1 queued');

    // Persists after hard reload
    await page.reload();
    await expect(page.getByTestId('column-in_progress').getByTestId('task-card-SS-106')).toBeVisible();
  });
});
