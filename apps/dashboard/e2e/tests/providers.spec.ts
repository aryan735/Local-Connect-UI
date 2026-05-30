import { test, expect } from '@playwright/test';

const BASE = 'http://localhost:5173';

const MOCK_USER = {
  id: 'user-001', name: 'Alice Smith', email: 'alice@example.com',
  roles: ['USER'], avgRating: null, totalRating: 0,
};

const MOCK_PROVIDERS = [
  {
    id: 'prov-001', name: 'Bob Plumber', email: 'bob@example.com',
    roles: ['PROVIDER', 'USER'], avgRating: 4.7, totalRating: 23,
    location: { city: 'Mumbai', state: 'Maharashtra' },
  },
  {
    id: 'prov-002', name: 'Charlie Electric', email: 'charlie@example.com',
    roles: ['PROVIDER', 'USER'], avgRating: 4.3, totalRating: 15,
    location: { city: 'Pune', state: 'Maharashtra' },
  },
];

async function setupMockAuth(page: import('@playwright/test').Page) {
  await page.route('**/localconnect/register/login', (route) =>
    route.fulfill({ status: 200, body: 'mock-token', contentType: 'text/plain' })
  );
  await page.route('**/localconnect/users', (route) => {
    if (route.request().method() === 'GET' && !route.request().url().includes('providers')) {
      route.fulfill({ status: 200, body: JSON.stringify(MOCK_USER), contentType: 'application/json' });
    } else route.continue();
  });
  await page.route('**/localconnect/users/providers', (route) =>
    route.fulfill({ status: 200, body: JSON.stringify(MOCK_PROVIDERS), contentType: 'application/json' })
  );
  await page.route('**/localconnect/booking/my-bookings', (route) =>
    route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
  );
  await page.route('**/localconnect/services/get-services', (route) =>
    route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
  );

  await page.goto(`${BASE}/login`);
  await page.fill('[data-testid="email-input"]', 'alice@example.com');
  await page.fill('[data-testid="password-input"]', 'password123');
  await page.click('[data-testid="login-button"]');
  await page.waitForURL(/\/dashboard/);
}

test.describe('Providers List', () => {
  test('displays provider cards', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/providers`);
    await expect(page.locator('text=Bob Plumber')).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('text=Charlie Electric')).toBeVisible();
  });

  test('shows location info for providers', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/providers`);
    await expect(page.locator('text=Mumbai, Maharashtra')).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('text=Pune, Maharashtra')).toBeVisible();
  });

  test('shows average rating', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/providers`);
    await expect(page.locator('text=4.7').first()).toBeVisible({ timeout: 8_000 });
  });

  test('shows View Profile links', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/providers`);
    const viewBtns = page.locator('text=View Profile');
    await expect(viewBtns.first()).toBeVisible({ timeout: 8_000 });
  });

  test('filters providers by search', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/providers`);
    await page.waitForSelector('text=Bob Plumber');
    await page.fill('input[placeholder="Search by name or city..."]', 'Charlie');
    await expect(page.locator('text=Charlie Electric')).toBeVisible();
    await expect(page.locator('text=Bob Plumber')).not.toBeVisible();
  });

  test('navigates to provider profile', async ({ page }) => {
    await setupMockAuth(page);

    await page.route('**/localconnect/users/provider-profile/providerId/prov-001', (route) =>
      route.fulfill({
        status: 200,
        body: JSON.stringify(MOCK_PROVIDERS[0]),
        contentType: 'application/json',
      })
    );
    await page.route('**/localconnect/ratings/provider/prov-001/average-rating', (route) =>
      route.fulfill({ status: 200, body: '4.7', contentType: 'text/plain' })
    );

    await page.goto(`${BASE}/providers`);
    await page.waitForSelector('[data-testid="view-provider-prov-001"]');
    await page.click('[data-testid="view-provider-prov-001"]');
    await expect(page).toHaveURL(/\/providers\/prov-001/);
    await expect(page.locator('text=Bob Plumber').first()).toBeVisible({ timeout: 8_000 });
  });
});
