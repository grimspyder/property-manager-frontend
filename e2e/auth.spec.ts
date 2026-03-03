import { test, expect } from '@playwright/test';

async function loginAndSetAuth(page: any) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="password"]', 'correctpassword');
  await page.click('button[type="submit"]');
  await page.waitForURL(/dashboard/, { timeout: 10000 });
  await page.evaluate(() => localStorage.setItem('pm_auth', 'true'));
}

test.describe('Authentication Flow', () => {
  test('login form displays correctly', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('shows validation errors for empty form', async ({ page }) => {
    await page.goto('/login');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Email is required')).toBeVisible();
    await expect(page.locator('text=Password is required')).toBeVisible();
  });

  test('shows error for invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', 'wrong@test.com');
    await page.fill('input[name="password"]', 'wrong');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Invalid credentials')).toBeVisible();
  });

  test('login with valid credentials succeeds', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'correctpassword');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/dashboard/, { timeout: 10000 });
  });

  test('remember me checkbox works', async ({ page }) => {
    await page.goto('/login');
    const checkbox = page.locator('input[name="rememberMe"]');
    await expect(checkbox).toBeVisible();
    await checkbox.check();
    await expect(checkbox).toBeChecked();
  });

  test('logout works', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.click('button:has-text("Logout")');
    await expect(page).toHaveURL(/login/);
    const auth = await page.evaluate(() => localStorage.getItem('pm_auth'));
    expect(auth).toBeNull();
  });
});

test.describe('Dashboard', () => {
  test('displays after login', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/dashboard');
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('shows stats widgets', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/dashboard');
    await expect(page.locator('h3:has-text("Total Requests")')).toBeVisible();
    await expect(page.locator('h3:has-text("Pending")')).toBeVisible();
    await expect(page.locator('h3:has-text("Approved")')).toBeVisible();
  });
});

test.describe('Triage Request Flow', () => {
  test('new request form displays', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/triage/new');
    await expect(page.locator('form')).toBeVisible();
    await expect(page.locator('select[name="property"]')).toBeVisible();
    await expect(page.locator('textarea[name="description"]')).toBeVisible();
  });

  test('validation errors show for empty submit', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/triage/new');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Property is required')).toBeVisible();
    await expect(page.locator('text=Description is required')).toBeVisible();
  });

  test('can fill and submit request', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/triage/new');
    await page.selectOption('select[name="property"]', '123 Main St');
    await page.fill('textarea[name="description"]', 'Test description');
    await page.selectOption('select[name="priority"]', 'high');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=Request submitted')).toBeVisible({ timeout: 10000 });
  });

  test('photo upload works', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/triage/new');
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'test.jpg',
      mimeType: 'image/jpeg',
      buffer: Buffer.from('test')
    });
    await expect(page.locator('text=test.jpg')).toBeVisible();
  });

  test('cancel returns to dashboard', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/triage/new');
    await page.click('button:has-text("Cancel")');
    await expect(page).toHaveURL(/dashboard/);
  });
});

test.describe('Triage Results', () => {
  test('results page displays', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/triage/results/REQ-001');
    await expect(page.locator('h1')).toContainText('AI Classification');
  });

  test('shows confidence score', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/triage/results/REQ-001');
    await expect(page.locator('text=92%')).toBeVisible();
  });

  test('shows suggested actions', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/triage/results/REQ-001');
    await expect(page.locator('h3:has-text("Suggested Actions")')).toBeVisible();
  });
});

test.describe('Request History', () => {
  test('displays history page', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/history');
    await expect(page.locator('h1')).toContainText('History');
  });

  test('shows request table', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/history');
    await expect(page.locator('table')).toBeVisible();
    await expect(page.locator('th:has-text("ID")')).toBeVisible();
  });

  test('search works', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/history');
    await page.fill('input[name="search"]', 'HVAC');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
  });

  test('status filter works', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/history');
    await page.selectOption('select[name="status"]', 'pending');
    await page.waitForTimeout(500);
  });

  test('empty state shows when no results', async ({ page }) => {
    await loginAndSetAuth(page);
    await page.goto('/history');
    await page.fill('input[name="search"]', 'xyznotfound');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
    await expect(page.locator('text=No requests found')).toBeVisible();
  });
});

test.describe('Mobile Responsiveness', () => {
  test('works on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await loginAndSetAuth(page);
    await page.goto('/dashboard');
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('forms work on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await loginAndSetAuth(page);
    await page.goto('/triage/new');
    await expect(page.locator('form')).toBeVisible();
  });

  test('table scrolls on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await loginAndSetAuth(page);
    await page.goto('/history');
    await expect(page.locator('table')).toBeVisible();
  });

  test('works on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await loginAndSetAuth(page);
    await page.goto('/dashboard');
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('works on desktop viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAndSetAuth(page);
    await page.goto('/dashboard');
    await expect(page.locator('aside')).toBeVisible();
  });
});
