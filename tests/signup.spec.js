// tests/signup.spec.js
const { test, expect } = require('@playwright/test');
const { SignupPage } = require('../pages/SignupPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { LoginPage } = require('../pages/LoginPage');

test.describe('@signup Signup Flow', () => {
  test('Valid signup with unique email and strong password', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);

    // Go to signup page
    await signupPage.goto();

    // Create unique email using timestamp
    const uniqueEmail = `test${Date.now()}@example.com`;

    // Perform signup with password that meets all requirements
    await signupPage.signup('Maliha', 'Mitu', uniqueEmail, 'Admin@1234!');

    // Verify signup worked
    await signupPage.verifySignupSuccess();

    // Take screenshot on success
    await page.screenshot({ 
      path: `screenshots/signup-success-${Date.now()}.png`,
      fullPage: true 
    });

    // Verify user is logged in
    await dashboardPage.isDashboardLoaded();
  });

  test('Signup and logout then login back', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);
    const loginPage = new LoginPage(page);
    
    const uniqueEmail = `test${Date.now()}@example.com`;
    const password = 'TestPass123!';

    // First signup
    await signupPage.goto();
    await signupPage.signup('John', 'Doe', uniqueEmail, password);
    await signupPage.verifySignupSuccess();
    await dashboardPage.isDashboardLoaded();
    
    // Logout
    await dashboardPage.logout();
    
    // Login back
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(uniqueEmail, password);
    await loginPage.isLoginSuccessful();
  });

  // Test each password requirement individually
  const weakPasswords = [
    { password: '123', reason: 'too short and missing requirements' },
    { password: 'password', reason: 'missing uppercase, number and special character' },
    { password: 'Password', reason: 'missing number and special character' },
    { password: 'Password123', reason: 'missing special character' },
    { password: 'password123!', reason: 'missing uppercase' },
    { password: 'PASSWORD123!', reason: 'missing lowercase' },
    { password: 'Password!', reason: 'missing number' },
    { password: 'Pass12!', reason: 'too short (less than 8 characters)' }
  ];

  weakPasswords.forEach(({ password, reason }) => {
    test(`Signup with weak password: ${reason}`, async ({ page }) => {
      const signupPage = new SignupPage(page);
      const uniqueEmail = `test${Date.now()}@example.com`;

      await signupPage.goto();
      
      // Fill form but check password validation
      const validation = await signupPage.signupWithPasswordValidation('Test', 'User', uniqueEmail, password);
      
      // Should stay on signup page
      await page.waitForTimeout(1000);
      const currentUrl = page.url();
      expect(currentUrl).toContain('signup');
    });
  });

  test('Signup with mismatched passwords', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const uniqueEmail = `test${Date.now()}@example.com`;

    await signupPage.goto();
    
    // Fill form with different confirm password
    await signupPage.page.fill(signupPage.firstNameInput, 'Test');
    await signupPage.page.fill(signupPage.lastNameInput, 'User');
    await signupPage.page.fill(signupPage.emailInput, uniqueEmail);
    await signupPage.page.fill(signupPage.passwordInput, 'TestPass123!');
    await signupPage.page.fill(signupPage.confirmPasswordInput, 'DifferentPass123!');
    await signupPage.submitForm();
    
    // Should show validation error or stay on signup page
    await signupPage.assertValidationError('match');
  });

  test('Signup with duplicate email should show error', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);
    const duplicateEmail = `duplicate${Date.now()}@example.com`;

    // First signup
    await signupPage.goto();
    await signupPage.signup('First', 'User', duplicateEmail, 'TestPass123!');
    await signupPage.verifySignupSuccess();
    await dashboardPage.isDashboardLoaded();
    await dashboardPage.logout();

    // Try to signup with same email
    await signupPage.goto();
    await signupPage.signup('Second', 'User', duplicateEmail, 'TestPass123!');
    
    // Should stay on signup page
    await page.waitForTimeout(2000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signup');
  });

  test('Empty form submission shows validation errors', async ({ page }) => {
    const signupPage = new SignupPage(page);
    
    await signupPage.goto();
    await signupPage.submitForm();
    
    // Should stay on signup page and show validation
    await page.waitForTimeout(1000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signup');
  });

  test('Invalid email format shows validation error', async ({ page }) => {
    const signupPage = new SignupPage(page);
    
    await signupPage.goto();
    await signupPage.signup('Test', 'User', 'invalid-email', 'TestPass123!');
    
    // Should stay on signup page
    const currentUrl = page.url();
    expect(currentUrl).toContain('signup');
  });

  test('Invalid name format shows validation error', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const uniqueEmail = `test${Date.now()}@example.com`;
    
    await signupPage.goto();
    
    // Try with numbers in name (should be invalid based on regex pattern)
    await signupPage.signup('Test123', 'User456', uniqueEmail, 'TestPass123!');
    
    // Should stay on signup page
    const currentUrl = page.url();
    expect(currentUrl).toContain('signup');
  });

  // Gmail aliasing test
  test('Signup with Gmail aliasing technique', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);
    
    // Use Gmail aliasing - assuming you have a Gmail account for testing
    const baseEmail = process.env.TEST_EMAIL || 'testuser@gmail.com';
    const [username, domain] = baseEmail.split('@');
    const aliasEmail = `${username}+signup${Date.now()}@${domain}`;

    await signupPage.goto();
    await signupPage.signup('Gmail', 'Alias', aliasEmail, 'TestPass123!');
    await signupPage.verifySignupSuccess();
    await dashboardPage.isDashboardLoaded();
  });
});
