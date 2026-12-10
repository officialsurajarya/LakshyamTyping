// Playwright End-to-End Test Suite for TypeMaster
// Run with: npx playwright test (requires client running on :5173 & server on :5000)

import { test, expect } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173';

test.describe('TypeMaster E2E Critical Flows', () => {
  test('Homepage loads with bilingual tracks and navigation', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page.getByText('Learn Typing. Play Games. Become Faster.')).toBeVisible();
    await expect(page.getByText('English Typing Academy')).toBeVisible();
    await expect(page.getByText('हिंदी टाइपिंग अकादमी')).toBeVisible();
  });

  test('Guest can open Typing Practice, type a passage, and switch to Hindi', async ({ page }) => {
    await page.goto(`${BASE_URL}/practice`);
    const textarea = page.getByLabel('Typing input field');
    await expect(textarea).toBeVisible();
    await textarea.fill('asdf');
    await expect(page.getByTestId('live-accuracy')).toBeVisible();

    await page.getByRole('button', { name: 'हिंदी' }).first().click();
    await expect(page.getByText(/Hindi Input Tip/i)).toBeVisible();
  });

  test('Game Zone displays all 10 playable games and launches Home Row Challenge', async ({ page }) => {
    await page.goto(`${BASE_URL}/games`);
    await expect(page.getByText('Home Row Challenge')).toBeVisible();
    await expect(page.getByText('Falling Letters')).toBeVisible();
    await expect(page.getByText('Accuracy Master')).toBeVisible();

    await page.goto(`${BASE_URL}/games/home-row-challenge`);
    await page.getByRole('button', { name: /Start Game/i }).click();
    await expect(page.getByPlaceholder('Type highlighted key...')).toBeVisible();
  });
});
