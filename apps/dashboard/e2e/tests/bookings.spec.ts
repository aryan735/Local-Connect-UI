import { test, expect } from '@playwright/test';

const BASE = 'http://localhost:5173';

const MOCK_USER = {
  id: 'user-001', name: 'Alice Smith', email: 'alice@example.com',
  phone: '+919876543210', roles: ['USER'], avgRating: null, totalRating: 0,
};
const MOCK_TOKEN = 'mock-jwt-token';

const MOCK_BOOKINGS = [
  {
    bookingId: 'booking-abc-0001',
    serviceId: 'svc-001',
    userId: 'user-001',
    providerId: 'prov-001',
    status: 'REQUESTED',
    bookingTime: '2026-05-01T10:00:00',
    paymentStatus: 'UNPAID',
  },
  {
    bookingId: 'booking-def-0002',
    serviceId: 'svc-002',
    userId: 'user-001',
    providerId: 'prov-002',
    status: 'CONFIRMED',
    bookingTime: '2026-05-02T14:00:00',
    paymentStatus: 'PAID',
  },
  {
    bookingId: 'booking-ghi-0003',
    serviceId: 'svc-003',
    userId: 'user-001',
    providerId: 'prov-001',
    status: 'CANCELLED',
    bookingTime: '2026-04-28T09:00:00',
    paymentStatus: 'UNPAID',
  },
];

async function setupMockAuth(page: import('@playwright/test').Page) {
  await page.route('**/localconnect/register/login', (route) =>
    route.fulfill({ status: 200, body: MOCK_TOKEN, contentType: 'text/plain' })
  );
  await page.route('**/localconnect/users', (route) => {
    if (route.request().method() === 'GET' && !route.request().url().includes('providers')) {
      route.fulfill({ status: 200, body: JSON.stringify(MOCK_USER), contentType: 'application/json' });
    } else route.continue();
  });
  await page.route('**/localconnect/booking/my-bookings', (route) =>
    route.fulfill({ status: 200, body: JSON.stringify(MOCK_BOOKINGS), contentType: 'application/json' })
  );
  await page.route('**/localconnect/services/get-services', (route) =>
    route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
  );
  await page.route('**/localconnect/users/providers', (route) =>
    route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
  );

  await page.goto(`${BASE}/login`);
  await page.fill('[data-testid="email-input"]', 'alice@example.com');
  await page.fill('[data-testid="password-input"]', 'password123');
  await page.click('[data-testid="login-button"]');
  await page.waitForURL(/\/dashboard/);
}

test.describe('Bookings List', () => {
  test('displays user bookings', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/bookings`);
    await expect(page.locator('text=#abc-0001').first()).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('text=#def-0002').first()).toBeVisible();
    await expect(page.locator('text=#ghi-0003').first()).toBeVisible();
  });

  test('shows correct status badges', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/bookings`);
    await expect(page.locator('text=REQUESTED').first()).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('text=CONFIRMED').first()).toBeVisible();
    await expect(page.locator('text=CANCELLED').first()).toBeVisible();
  });

  test('shows cancel button for REQUESTED bookings', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/bookings`);
    const cancelBtn = page.locator('button:has-text("Cancel")').first();
    await expect(cancelBtn).toBeVisible({ timeout: 8_000 });
  });

  test('opens cancel confirmation modal', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/bookings`);
    await page.waitForSelector('button:has-text("Cancel")');
    await page.click('button:has-text("Cancel")');
    await expect(page.locator('text=Cancel Booking')).toBeVisible();
    await expect(page.locator('text=Are you sure you want to cancel')).toBeVisible();
  });

  test('closes cancel modal on dismiss', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/bookings`);
    await page.waitForSelector('button:has-text("Cancel")');
    await page.click('button:has-text("Cancel")');
    await expect(page.locator('text=Cancel Booking')).toBeVisible();
    // Click the Cancel button inside the modal footer
    const modalCancelBtn = page.locator('[role="dialog"] button:has-text("Cancel")');
    await modalCancelBtn.click();
    await expect(page.locator('text=Cancel Booking')).not.toBeVisible();
  });

  test('shows PAID payment badge for confirmed paid booking', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/bookings`);
    await expect(page.locator('text=PAID').first()).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('text=UNPAID').first()).toBeVisible();
  });

  test('shows tabs for My Bookings', async ({ page }) => {
    await setupMockAuth(page);
    await page.goto(`${BASE}/bookings`);
    await expect(page.locator('button[role="tab"]:has-text("My Bookings")')).toBeVisible({ timeout: 5_000 });
  });
});

test.describe('Booking Detail', () => {
  test('shows booking detail for valid ID', async ({ page }) => {
    await setupMockAuth(page);
    await page.route('**/localconnect/booking/booking-status/booking-abc-0001', (route) =>
      route.fulfill({
        status: 200,
        body: JSON.stringify(MOCK_BOOKINGS[0]),
        contentType: 'application/json',
      })
    );
    await page.goto(`${BASE}/bookings/booking-abc-0001`);
    await expect(page.locator('text=#abc-0001')).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('text=Booking Status')).toBeVisible();
  });
});
