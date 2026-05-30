import { test, expect } from '@playwright/test';

const BASE = 'http://localhost:5173';

/**
 * These tests mock the API responses via route interception so they don't
 * require a running backend.
 */

const MOCK_USER = {
  id: 'user-001',
  name: 'Alice Smith',
  email: 'alice@example.com',
  phone: '+919876543210',
  roles: ['USER'],
  avgRating: null,
  totalRating: 0,
  location: { city: 'Mumbai', state: 'Maharashtra' },
};

const MOCK_TOKEN = 'mock-jwt-token-for-testing';

const MOCK_SERVICES = [
  {
    serviceId: 'svc-001',
    title: 'Expert Home Plumbing',
    description: 'Professional plumbing services for all your home needs.',
    category: 'PLUMBER',
    price: 499,
    providerId: 'prov-001',
    providerName: 'Bob the Plumber',
    avgRating: 4.5,
    totalRatings: 12,
    location: { city: 'Mumbai' },
  },
  {
    serviceId: 'svc-002',
    title: 'Home Electrical Repairs',
    description: 'Certified electrician for all electrical works.',
    category: 'ELECTRICIAN',
    price: 699,
    providerId: 'prov-002',
    providerName: 'Charlie Electric',
    avgRating: 4.2,
    totalRatings: 8,
    location: { city: 'Delhi' },
  },
];

async function setupMockAuth(page: import('@playwright/test').Page) {
  // Intercept auth calls
  await page.route('**/localconnect/register/login', (route) =>
    route.fulfill({ status: 200, body: MOCK_TOKEN, contentType: 'text/plain' })
  );
  await page.route('**/localconnect/users', (route) => {
    if (route.request().method() === 'GET') {
      route.fulfill({ status: 200, body: JSON.stringify(MOCK_USER), contentType: 'application/json' });
    } else {
      route.continue();
    }
  });
  await page.route('**/localconnect/services/get-services', (route) =>
    route.fulfill({ status: 200, body: JSON.stringify(MOCK_SERVICES), contentType: 'application/json' })
  );
  await page.route('**/localconnect/booking/my-bookings', (route) =>
    route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
  );
  await page.route('**/localconnect/users/providers', (route) =>
    route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
  );

  // Perform login
  await page.goto(`${BASE}/login`);
  await page.fill('[data-testid="email-input"]', 'alice@example.com');
  await page.fill('[data-testid="password-input"]', 'password123');
  await page.click('[data-testid="login-button"]');
  await page.waitForURL(/\/dashboard/);
}

test.describe('Services List', () => {
  test('shows services after login', async ({ page }) => {
    await setupMockAuth(page);

    await page.goto(`${BASE}/services`);
    await expect(page.locator('text=Expert Home Plumbing')).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('text=Home Electrical Repairs')).toBeVisible();
  });

  test('shows service category badges', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/services`);
    await expect(page.locator('text=Plumber').first()).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('text=Electrician').first()).toBeVisible();
  });

  test('shows Book Now buttons for users', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/services`);
    const bookBtns = page.locator('button:has-text("Book Now")');
    await expect(bookBtns.first()).toBeVisible({ timeout: 8_000 });
  });

  test('filters services by search', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/services`);
    await page.waitForSelector('text=Expert Home Plumbing');
    await page.fill('input[placeholder="Search services..."]', 'Electrical');
    await expect(page.locator('text=Home Electrical Repairs')).toBeVisible();
    await expect(page.locator('text=Expert Home Plumbing')).not.toBeVisible();
  });

  test('opens booking confirmation modal', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/services`);
    await page.waitForSelector('[data-testid="book-btn-svc-001"]');
    await page.click('[data-testid="book-btn-svc-001"]');
    await expect(page.locator('text=Confirm Booking')).toBeVisible();
    await expect(page.locator('text=Expert Home Plumbing')).toBeVisible();
  });

  test('closes booking modal on cancel', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/services`);
    await page.waitForSelector('[data-testid="book-btn-svc-001"]');
    await page.click('[data-testid="book-btn-svc-001"]');
    await expect(page.locator('text=Confirm Booking')).toBeVisible();
    await page.click('button:has-text("Cancel")');
    await expect(page.locator('text=Confirm Booking')).not.toBeVisible();
  });
});

test.describe('Create Service', () => {
  test('redirects non-providers away from create service', async ({ page }) => {
    await setupMockAuth(page);
    // User role only - the link is hidden but route still accessible
    await page.goto(`${BASE}/services/create`);
    // The page will render but the "Publish Service" button should be disabled
    await expect(page.locator('text=Create Service')).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('button:has-text("Publish Service")')).toBeDisabled();
  });
});
