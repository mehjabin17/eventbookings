const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { SignupPage } = require('../pages/SignupPage');
const { DashboardPage } = require('../pages/DashboardPage');

test.describe('@login Login Flow', () => {
  let validTestEmail;
  let validTestPassword = 'Admin@1234!';

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const signupPage = new SignupPage(page);
    validTestEmail = `logintest${Date.now()}@example.com`;
    await signupPage.goto();
    await signupPage.signup('Login', 'Tester', validTestEmail, validTestPassword);
    await signupPage.verifySignupSuccess();
    await context.close();
  });

  test('Login page loads correctly and all elements are visible', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    await loginPage.isFormElementsVisible();
  });

  test('Valid login credentials should redirect to dashboard', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(validTestEmail, validTestPassword);
    await loginPage.isLoginSuccessful();
    await dashboardPage.isDashboardLoaded();
  });

  test('Empty email shows validation error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials('', validTestPassword);
    await loginPage.assertValidationError('required');
  });

  test('Empty password shows validation error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(validTestEmail, '');
    await loginPage.assertValidationError('required');
  });

  test('Empty form submission shows validation', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    await loginPage.submitEmptyForm();
    const currentUrl = page.url();
    expect(currentUrl).toContain('signin');
  });

  test('Invalid email format', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials('invalid-email', validTestPassword);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signin');
  });

  test('Wrong password should stay on signin page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(validTestEmail, 'WrongPassword123!');
    await page.waitForTimeout(2000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signin');
  });

  test('Non-existing user should stay on signin page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials('nonexistent@example.com', validTestPassword);
    await page.waitForTimeout(2000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signin');
  });

  test('Remember me checkbox functionality', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(validTestEmail, validTestPassword, true);
    await loginPage.isLoginSuccessful();
    await dashboardPage.isDashboardLoaded();
  });

  test('Forgot password link is functional', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigateToLogin();
    await loginPage.clickForgotPassword();
    await page.waitForTimeout(1000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('forgotpassword');
  });

  const invalidCredentials = [
    { email: 'test@email.com', password: '', description: 'empty password' },
    { email: '', password: 'password123', description: 'empty email' },
    { email: 'invalid.email', password: 'Valid123!', description: 'invalid email format' },
    { email: 'valid@email.com', password: 'short', description: 'short password' }
  ];

  invalidCredentials.forEach(({ email, password, description }) => {
    test(`Login with ${description} should stay on signin page`, async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.navigateToLogin();
      await loginPage.loginWithCredentials(email, password);
      await page.waitForTimeout(1500);
      const currentUrl = page.url();
      expect(currentUrl).toContain('signin');
    });
  });
});
