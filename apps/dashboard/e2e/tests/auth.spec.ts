import { test, expect } from '@playwright/test';

const BASE = 'http://localhost:5173';

// ── Helpers ──────────────────────────────────────────────────────────────────

async function login(page: import('@playwright/test').Page, email: string, password: string) {
  await page.goto(`${BASE}/login`);
  await page.waitForSelector('[data-testid="email-input"]');
  await page.fill('[data-testid="email-input"]', email);
  await page.fill('[data-testid="password-input"]', password);
  await page.click('[data-testid="login-button"]');
}

// ── Tests ─────────────────────────────────────────────────────────────────────

test.describe('Login Page', () => {
  test('renders login form', async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await expect(page.locator('text=Sign in to LocalConnect')).toBeVisible();
    await expect(page.locator('[data-testid="email-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-button"]')).toBeVisible();
  });

  test('shows error with wrong credentials', async ({ page }) => {
    await login(page, 'wrong@example.com', 'wrongpassword');
    const error = page.locator('[role="alert"]').first();
    await expect(error).toBeVisible({ timeout: 8_000 });
  });

  test('redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    await expect(page).toHaveURL(/\/login/);
  });

  test('has link to register page', async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.click('text=Create one');
    await expect(page).toHaveURL(/\/register/);
  });

  test('has link to forgot password page', async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.click('text=Forgot password?');
    await expect(page).toHaveURL(/\/forgot-password/);
  });
});

test.describe('Register Page', () => {
  test('renders registration form', async ({ page }) => {
    await page.goto(`${BASE}/register`);
    await expect(page.locator('text=Create your account')).toBeVisible();
    await expect(page.locator('[data-testid="name-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="reg-email-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="reg-password-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="role-select"]')).toBeVisible();
    await expect(page.locator('[data-testid="register-button"]')).toBeVisible();
  });

  test('shows validation for empty form', async ({ page }) => {
    await page.goto(`${BASE}/register`);
    // The HTML5 required attributes will stop submission; button should not navigate
    await page.click('[data-testid="register-button"]');
    await expect(page).toHaveURL(/\/register/);
  });

  test('has link back to login', async ({ page }) => {
    await page.goto(`${BASE}/register`);
    await page.click('text=Sign in');
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('Forgot Password Page', () => {
  test('renders forgot password page', async ({ page }) => {
    await page.goto(`${BASE}/forgot-password`);
    await expect(page.locator('text=Reset your password')).toBeVisible();
    await expect(page.locator('text=Send OTP to email')).toBeVisible();
  });
});

test.describe('Reset Password Page', () => {
  test('renders reset password form', async ({ page }) => {
    await page.goto(`${BASE}/reset-password`);
    await expect(page.locator('text=Set a new password')).toBeVisible();
    await expect(page.locator('text=Reset password')).toBeVisible();
  });
});
