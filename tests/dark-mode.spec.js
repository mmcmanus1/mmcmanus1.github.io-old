// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * Dark Mode Tests
 *
 * These tests verify that the dark mode toggle works correctly:
 * 1. Toggle button exists and is clickable
 * 2. Clicking toggle changes data-theme attribute
 * 3. Theme preference is saved to localStorage
 * 4. Icon visibility changes correctly
 * 5. CSS variables are applied correctly
 */

test.describe('Dark Mode Toggle', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('toggle button exists on homepage', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('#theme-toggle');
    await expect(toggle).toBeVisible();
  });

  test('clicking toggle changes data-theme attribute', async ({ page }) => {
    await page.goto('/');

    // Initial state should not have data-theme="dark"
    const html = page.locator('html');
    await expect(html).not.toHaveAttribute('data-theme', 'dark');

    // Click toggle to switch to dark mode
    await page.click('#theme-toggle');
    await expect(html).toHaveAttribute('data-theme', 'dark');

    // Click again to switch back to light mode
    await page.click('#theme-toggle');
    await expect(html).toHaveAttribute('data-theme', 'light');
  });

  test('theme preference is saved to localStorage', async ({ page }) => {
    await page.goto('/');

    // Click toggle to switch to dark mode
    await page.click('#theme-toggle');

    // Check localStorage
    const theme = await page.evaluate(() => localStorage.getItem('theme'));
    expect(theme).toBe('dark');

    // Click again
    await page.click('#theme-toggle');
    const themeAfter = await page.evaluate(() => localStorage.getItem('theme'));
    expect(themeAfter).toBe('light');
  });

  test('theme persists after page reload', async ({ page }) => {
    await page.goto('/');

    // Switch to dark mode
    await page.click('#theme-toggle');

    // Reload page
    await page.reload();

    // Should still be dark mode
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('icon visibility changes correctly in centered layout', async ({ page }) => {
    await page.goto('/');

    const toggle = page.locator('#theme-toggle');
    const moonIcon = toggle.locator('.moon-icon');
    const sunIcon = toggle.locator('.sun-icon');

    // In light mode: moon should be visible, sun should be hidden
    await expect(moonIcon).toBeVisible();
    await expect(sunIcon).toBeHidden();

    // Click to switch to dark mode
    await page.click('#theme-toggle');

    // In dark mode: sun should be visible, moon should be hidden
    await expect(sunIcon).toBeVisible();
    await expect(moonIcon).toBeHidden();
  });

  test('background color changes in dark mode', async ({ page }) => {
    await page.goto('/');

    // Get initial background color
    const initialBgColor = await page.evaluate(() => {
      return getComputedStyle(document.body).backgroundColor;
    });

    // Switch to dark mode
    await page.click('#theme-toggle');

    // Get dark mode background color
    const darkBgColor = await page.evaluate(() => {
      return getComputedStyle(document.body).backgroundColor;
    });

    // Colors should be different
    expect(darkBgColor).not.toBe(initialBgColor);

    // Dark mode background should be dark (rgb values should be low)
    // #474747 = rgb(71, 71, 71)
    expect(darkBgColor).toMatch(/rgb\(71,\s*71,\s*71\)/);
  });

  test('text color changes in dark mode', async ({ page }) => {
    await page.goto('/');

    // Get initial text color
    const initialTextColor = await page.evaluate(() => {
      return getComputedStyle(document.body).color;
    });

    // Switch to dark mode
    await page.click('#theme-toggle');

    // Get dark mode text color
    const darkTextColor = await page.evaluate(() => {
      return getComputedStyle(document.body).color;
    });

    // Colors should be different
    expect(darkTextColor).not.toBe(initialTextColor);

    // Dark mode text should be white (rgb values should be high)
    // #ffffff = rgb(255, 255, 255)
    expect(darkTextColor).toMatch(/rgb\(255,\s*255,\s*255\)/);
  });

  test('respects system dark mode preference when no localStorage', async ({ page }) => {
    // Emulate dark color scheme
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');

    // Should automatically be in dark mode
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('localStorage preference overrides system preference', async ({ page }) => {
    // Set light mode in localStorage, but emulate dark system preference
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('theme', 'light'));
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.reload();

    // Should respect localStorage (light mode) despite system dark preference
    const html = page.locator('html');
    await expect(html).not.toHaveAttribute('data-theme', 'dark');
  });
});
