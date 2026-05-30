import { test, expect } from '@playwright/test';

const BASE = 'http://localhost:5173';

const MOCK_ADMIN = {
  id: 'admin-001', name: 'Super Admin', email: 'admin@example.com',
  phone: null, roles: ['ADMIN', 'USER'], avgRating: null, totalRating: 0,
};

const MOCK_TOKEN = 'mock-admin-jwt-token';

const MOCK_BOOKINGS = [
  {
    bookingId: 'bk-admin-001',
    serviceId: 'svc-001',
    userId: 'user-001',
    providerId: 'prov-001',
    status: 'REQUESTED',
    bookingTime: '2026-05-10T10:00:00',
    paymentStatus: 'UNPAID',
  },
  {
    bookingId: 'bk-admin-002',
    serviceId: 'svc-002',
    userId: 'user-002',
    providerId: 'prov-002',
    status: 'CONFIRMED',
    bookingTime: '2026-05-11T14:00:00',
    paymentStatus: 'PAID',
  },
];

async function setupAdminAuth(page: import('@playwright/test').Page) {
  await page.route('**/localconnect/register/login', (route) =>
    route.fulfill({ status: 200, body: MOCK_TOKEN, contentType: 'text/plain' })
  );
  await page.route('**/localconnect/users', (route) => {
    if (route.request().method() === 'GET' && !route.request().url().includes('providers')) {
      route.fulfill({ status: 200, body: JSON.stringify(MOCK_ADMIN), contentType: 'application/json' });
    } else route.continue();
  });
  await page.route('**/localconnect/admin/get-bookings', (route) =>
    route.fulfill({ status: 200, body: JSON.stringify(MOCK_BOOKINGS), contentType: 'application/json' })
  );
  await page.route('**/localconnect/booking/my-bookings', (route) =>
    route.fulfill({ status: 200, body: JSON.stringify([]), contentType: 'application/json' })
  );
  await page.route('**/localconnect/booking/provider/bookings', (route) =>
    route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
  );
  await page.route('**/localconnect/services/get-services', (route) =>
    route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
  );
  await page.route('**/localconnect/users/providers', (route) =>
    route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
  );

  await page.goto(`${BASE}/login`);
  await page.fill('[data-testid="email-input"]', 'admin@example.com');
  await page.fill('[data-testid="password-input"]', 'admin123');
  await page.click('[data-testid="login-button"]');
  await page.waitForURL(/\/dashboard/);
}

test.describe('Admin Dashboard', () => {
  test('shows Admin Panel link in sidebar for admins', async ({ page }) => {
    await setupAdminAuth(page);
    await expect(page.locator('text=Admin Panel')).toBeVisible({ timeout: 8_000 });
  });

  test('loads admin dashboard with all bookings', async ({ page }) => {
    await setupAdminAuth(page);
    await page.goto(`${BASE}/admin`);
    await expect(page.locator('text=Admin Panel').first()).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('text=#admin-001').first()).toBeVisible();
    await expect(page.locator('text=#admin-002').first()).toBeVisible();
  });

  test('shows all booking status badges', async ({ page }) => {
    await setupAdminAuth(page);
    await page.goto(`${BASE}/admin`);
    await expect(page.locator('text=REQUESTED').first()).toBeVisible({ timeout: 8_000 });
    await expect(page.locator('text=CONFIRMED').first()).toBeVisible();
  });

  test('shows user management tab', async ({ page }) => {
    await setupAdminAuth(page);
    await page.goto(`${BASE}/admin`);
    await page.click('button[role="tab"]:has-text("User Management")');
    await expect(page.locator('text=Promote User to Admin')).toBeVisible({ timeout: 5_000 });
    await expect(page.locator('text=Delete User')).toBeVisible();
    await expect(page.locator('text=Update User Role')).toBeVisible();
  });

  test('Make Admin button is disabled when email is empty', async ({ page }) => {
    await setupAdminAuth(page);
    await page.goto(`${BASE}/admin`);
    await page.click('button[role="tab"]:has-text("User Management")');
    await expect(page.locator('[data-testid="create-admin-btn"]')).toBeDisabled({ timeout: 5_000 });
  });

  test('Make Admin button enables when email is entered', async ({ page }) => {
    await setupAdminAuth(page);
    await page.goto(`${BASE}/admin`);
    await page.click('button[role="tab"]:has-text("User Management")');
    await page.fill('[data-testid="create-admin-email"]', 'newadmin@example.com');
    await expect(page.locator('[data-testid="create-admin-btn"]')).not.toBeDisabled({ timeout: 5_000 });
  });

  test('Delete User button is disabled when email is empty', async ({ page }) => {
    await setupAdminAuth(page);
    await page.goto(`${BASE}/admin`);
    await page.click('button[role="tab"]:has-text("User Management")');
    await expect(page.locator('[data-testid="delete-user-btn"]')).toBeDisabled({ timeout: 5_000 });
  });

  test('opens delete confirmation modal', async ({ page }) => {
    await setupAdminAuth(page);
    await page.goto(`${BASE}/admin`);
    await page.click('button[role="tab"]:has-text("User Management")');
    await page.fill('[data-testid="delete-user-email"]', 'victim@example.com');
    await page.click('[data-testid="delete-user-btn"]');
    await expect(page.locator('text=Delete User')).toBeVisible({ timeout: 5_000 });
    await expect(page.locator('text=Are you sure you want to permanently delete')).toBeVisible();
  });

  test('shows provider services tab', async ({ page }) => {
    await setupAdminAuth(page);
    await page.goto(`${BASE}/admin`);
    await page.click('button[role="tab"]:has-text("Provider Services")');
    await expect(page.locator('text=Look Up Provider Services')).toBeVisible({ timeout: 5_000 });
  });

  test('non-admin users cannot access admin page', async ({ page }) => {
    // Regular user session
    const mockUser = {
      id: 'user-regular', name: 'Regular User', email: 'user@example.com',
      roles: ['USER'], avgRating: null, totalRating: 0,
    };
    await page.route('**/localconnect/register/login', (route) =>
      route.fulfill({ status: 200, body: 'user-token', contentType: 'text/plain' })
    );
    await page.route('**/localconnect/users', (route) => {
      if (route.request().method() === 'GET') {
        route.fulfill({ status: 200, body: JSON.stringify(mockUser), contentType: 'application/json' });
      } else route.continue();
    });
    await page.route('**/localconnect/booking/my-bookings', (route) =>
      route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
    );
    await page.route('**/localconnect/services/get-services', (route) =>
      route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
    );
    await page.route('**/localconnect/users/providers', (route) =>
      route.fulfill({ status: 200, body: '[]', contentType: 'application/json' })
    );

    await page.goto(`${BASE}/login`);
    await page.fill('[data-testid="email-input"]', 'user@example.com');
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.click('[data-testid="login-button"]');
    await page.waitForURL(/\/dashboard/);

    // Admin Panel should NOT appear in sidebar
    await expect(page.locator('text=Admin Panel')).not.toBeVisible();

    // Navigating to /admin should redirect to dashboard
    await page.goto(`${BASE}/admin`);
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
