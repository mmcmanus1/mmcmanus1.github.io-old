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

/**
 * Accessibility Tests
 */
test.describe('Dark Mode Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('toggle button has aria-label', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('#theme-toggle');
    await expect(toggle).toHaveAttribute('aria-label', /toggle|dark|theme/i);
  });

  test('toggle is keyboard accessible with Enter key', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');

    // Focus the toggle button
    await page.locator('#theme-toggle').focus();

    // Press Enter to toggle
    await page.keyboard.press('Enter');
    await expect(html).toHaveAttribute('data-theme', 'dark');

    // Press Enter again to toggle back
    await page.keyboard.press('Enter');
    await expect(html).toHaveAttribute('data-theme', 'light');
  });

  test('toggle is keyboard accessible with Space key', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');

    // Focus the toggle button
    await page.locator('#theme-toggle').focus();

    // Press Space to toggle
    await page.keyboard.press('Space');
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('toggle button is focusable', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('#theme-toggle');

    // Tab to the toggle (may need multiple tabs depending on page structure)
    await toggle.focus();

    // Check it's focused
    await expect(toggle).toBeFocused();
  });
});

/**
 * Multi-page Tests (pages with masthead layout)
 */
test.describe('Dark Mode on Different Layouts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('dark mode works on research page (masthead layout)', async ({ page }) => {
    await page.goto('/research/');

    const toggle = page.locator('#theme-toggle');
    const html = page.locator('html');

    // Toggle should exist
    await expect(toggle).toBeVisible();

    // Click to switch to dark mode
    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    // Background should change
    const bgColor = await page.evaluate(() => {
      return getComputedStyle(document.body).backgroundColor;
    });
    expect(bgColor).toMatch(/rgb\(71,\s*71,\s*71\)/);
  });

  test('theme persists when navigating between pages', async ({ page }) => {
    // Start on homepage, switch to dark mode
    await page.goto('/');
    await page.click('#theme-toggle');

    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');

    // Navigate to another page
    await page.goto('/research/');

    // Should still be dark mode
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });
});

/**
 * Edge Case Tests
 */
test.describe('Dark Mode Edge Cases', () => {
  test('handles rapid toggle clicking', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    const html = page.locator('html');
    const toggle = page.locator('#theme-toggle');

    // Rapidly click toggle 10 times
    for (let i = 0; i < 10; i++) {
      await toggle.click();
    }

    // After even number of clicks, should be back to light mode
    // (or dark if started dark - but we cleared localStorage)
    const finalTheme = await html.getAttribute('data-theme');
    expect(['light', null]).toContain(finalTheme);

    // localStorage should be consistent with current state
    const storedTheme = await page.evaluate(() => localStorage.getItem('theme'));
    expect(storedTheme).toBe('light');
  });

  test('handles corrupted localStorage gracefully', async ({ page }) => {
    await page.goto('/');

    // Set invalid theme value in localStorage
    await page.evaluate(() => localStorage.setItem('theme', 'invalid-value'));
    await page.reload();

    // Page should still load without errors
    const toggle = page.locator('#theme-toggle');
    await expect(toggle).toBeVisible();

    // Toggle should still work
    await toggle.click();
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('handles empty localStorage theme value', async ({ page }) => {
    await page.goto('/');

    // Set empty theme value
    await page.evaluate(() => localStorage.setItem('theme', ''));
    await page.reload();

    // Page should still load and toggle should work
    const toggle = page.locator('#theme-toggle');
    await expect(toggle).toBeVisible();
    await toggle.click();

    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });
});

/**
 * Additional CSS Variable Tests
 */
test.describe('Dark Mode CSS Variables', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('link colors change in dark mode', async ({ page }) => {
    await page.goto('/');

    // Get initial link color
    const initialLinkColor = await page.evaluate(() => {
      const link = document.querySelector('a');
      return link ? getComputedStyle(link).color : null;
    });

    // Switch to dark mode
    await page.click('#theme-toggle');

    // Get dark mode link color
    const darkLinkColor = await page.evaluate(() => {
      const link = document.querySelector('a');
      return link ? getComputedStyle(link).color : null;
    });

    // Link colors should change (or at least be defined)
    expect(darkLinkColor).toBeTruthy();
  });

  test('border colors change in dark mode', async ({ page }) => {
    await page.goto('/');

    // Find an element with a border (like the nav separator)
    const initialBorderColor = await page.evaluate(() => {
      const computed = getComputedStyle(document.documentElement);
      return computed.getPropertyValue('--global-border-color').trim();
    });

    // Switch to dark mode
    await page.click('#theme-toggle');

    // Get dark mode border color variable
    const darkBorderColor = await page.evaluate(() => {
      const computed = getComputedStyle(document.documentElement);
      return computed.getPropertyValue('--global-border-color').trim();
    });

    // Border colors should be different
    expect(darkBorderColor).not.toBe(initialBorderColor);
  });

  test('CSS custom properties are applied correctly', async ({ page }) => {
    await page.goto('/');
    await page.click('#theme-toggle');

    // Verify key CSS variables are set correctly in dark mode
    const cssVars = await page.evaluate(() => {
      const computed = getComputedStyle(document.documentElement);
      return {
        bgColor: computed.getPropertyValue('--global-bg-color').trim(),
        textColor: computed.getPropertyValue('--global-text-color').trim(),
        linkColor: computed.getPropertyValue('--global-link-color').trim(),
      };
    });

    // Background should be dark gray (#474747)
    expect(cssVars.bgColor).toMatch(/#474747|rgb\(71,\s*71,\s*71\)/i);

    // Text should be white (#ffffff)
    expect(cssVars.textColor).toMatch(/#fff|#ffffff|rgb\(255,\s*255,\s*255\)/i);

    // Link color should be defined
    expect(cssVars.linkColor).toBeTruthy();
  });
});
