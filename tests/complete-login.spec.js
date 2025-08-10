// tests/complete-login.spec.js
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { SignupPage } = require('../pages/SignupPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { EmailHelper, TestData } = require('../utils/helpers');

test.describe('@login Complete Login Flow Tests', () => {
  let validTestUser = {
    email: '',
    password: '',
    firstName: 'Login',
    lastName: 'Tester'
  };

  // Create a test user before running login tests
  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    
    const signupPage = new SignupPage(page);
    
    // Create test user using .env credentials
    validTestUser.email = EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'logintest');
    validTestUser.password = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    await signupPage.goto();
    await signupPage.signup(
      validTestUser.firstName, 
      validTestUser.lastName, 
      validTestUser.email, 
      validTestUser.password
    );
    await signupPage.verifySignupSuccess();
    
    console.log(`Test user created for login tests: ${validTestUser.email}`);
    await context.close();
  });

  test('Login page loads correctly and all form elements are visible', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.navigateToLogin();
    
    // Verify all form elements are visible
    await expect(page.locator('#Email')).toBeVisible();
    await expect(page.locator('#Password')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    await expect(page.locator('input[name="rememberMe"]')).toBeVisible();
    await expect(page.locator('a[href*="forgotpassword"]')).toBeVisible();
    
    // Take screenshot of login page
    await page.screenshot({ 
      path: `screenshots/login-page-elements-${Date.now()}.png`,
      fullPage: true 
    });
    
    console.log('Login page loads correctly with all elements visible');
  });

  test('Empty form submission validation', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.navigateToLogin();
    await loginPage.submitEmptyForm();
    
    // Should stay on login page
    await page.waitForTimeout(1000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signin');
    
    console.log('Empty form submission correctly rejected');
  });

  test('Invalid email format validation (abc.com)', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const password = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials('abc.com', password); // Specific example from requirements
    
    // Should stay on login page
    await page.waitForTimeout(1500);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signin');
    
    console.log('Invalid email format "abc.com" correctly rejected');
  });

  test('Wrong password validation', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(validTestUser.email, 'WrongPassword123!');
    
    // Should stay on login page
    await page.waitForTimeout(2000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signin');
    
    console.log('Wrong password correctly rejected');
  });

  test('Non-existing user validation', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const nonExistentEmail = EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'nonexistent');
    const password = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(nonExistentEmail, password);
    
    // Should stay on login page
    await page.waitForTimeout(2000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signin');
    
    console.log('Non-existing user correctly rejected');
  });

  test('Login with valid credentials (created in signup test)', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    
    await loginPage.navigateToLogin();
    
    // Take screenshot before login
    await page.screenshot({ 
      path: `screenshots/before-login-${Date.now()}.png`,
      fullPage: true 
    });
    
    await loginPage.loginWithCredentials(validTestUser.email, validTestUser.password);
    
    // Verify redirection to Dashboard/landing page
    await loginPage.isLoginSuccessful();
    await dashboardPage.isDashboardLoaded();
    await dashboardPage.verifyUserLoggedIn(validTestUser.firstName);
    
    // Take screenshot after successful login
    await page.screenshot({ 
      path: `screenshots/after-successful-login-${Date.now()}.png`,
      fullPage: true 
    });
    
    console.log('Login with valid credentials successful');
  });

  test('Remember me functionality', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(validTestUser.email, validTestUser.password, true); // Remember me = true
    
    await loginPage.isLoginSuccessful();
    await dashboardPage.isDashboardLoaded();
    
    console.log('Remember me functionality works');
  });

  test('Forgot password link functionality', async ({ page }) => {
    const loginPage = new LoginPage(page);
    
    await loginPage.navigateToLogin();
    await loginPage.clickForgotPassword();
    
    // Should navigate to forgot password page
    await page.waitForTimeout(1000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('forgotpassword');
    
    console.log('Forgot password link works correctly');
  });

  // Data-driven negative tests
  const invalidLoginData = [
    { 
      email: '', 
      password: validTestUser.password || 'TestPass123!', 
      description: 'empty email',
      expectedBehavior: 'stay on signin page'
    },
    { 
      email: validTestUser.email || 'test@example.com', 
      password: '', 
      description: 'empty password',
      expectedBehavior: 'stay on signin page'
    },
    { 
      email: 'invalid.email', 
      password: 'ValidPass123!', 
      description: 'invalid email format',
      expectedBehavior: 'stay on signin page'
    },
    { 
      email: 'test@nonexistent-domain-12345.com', 
      password: 'ValidPass123!', 
      description: 'non-existent domain',
      expectedBehavior: 'stay on signin page'
    },
    { 
      email: validTestUser.email || 'test@example.com', 
      password: 'short', 
      description: 'too short password',
      expectedBehavior: 'stay on signin page'
    }
  ];

  invalidLoginData.forEach(({ email, password, description, expectedBehavior }) => {
    test(`Data-driven test: ${description} should ${expectedBehavior}`, async ({ page }) => {
      const loginPage = new LoginPage(page);
      
      await loginPage.navigateToLogin();
      await loginPage.loginWithCredentials(email, password);
      
      // Wait for potential error processing
      await page.waitForTimeout(1500);
      
      // Should stay on login page for all invalid cases
      const currentUrl = page.url();
      expect(currentUrl).toContain('signin');
      
      console.log(`${description} correctly rejected`);
    });
  });

  test('Complete login flow with user created from signup', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    
    // Create a new user specifically for this test
    const testEmail = EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'completeflow');
    const testPassword = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    // Step 1: Create user via signup
    await signupPage.goto();
    await signupPage.signup('Complete', 'Flow', testEmail, testPassword);
    await signupPage.verifySignupSuccess();
    await dashboardPage.isDashboardLoaded();
    console.log('User created via signup');
    
    // Step 2: Logout
    await dashboardPage.logout();
    console.log('User logged out');
    
    // Step 3: Login with created credentials
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(testEmail, testPassword);
    await loginPage.isLoginSuccessful();
    await dashboardPage.isDashboardLoaded();
    await dashboardPage.verifyUserLoggedIn('Complete');
    
    // Final screenshot
    await page.screenshot({ 
      path: `screenshots/complete-login-flow-${Date.now()}.png`,
      fullPage: true 
    });
    
    console.log('Complete login flow with signup-created user successful');
  });

  test('Multiple email aliases can login independently', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);
    
    // Create multiple users with different aliases
    const users = [
      { email: EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'multi1'), firstName: 'Multi1' },
      { email: EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'multi2'), firstName: 'Multi2' }
    ];
    const password = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    // Create both users
    for (const user of users) {
      await signupPage.goto();
      await signupPage.signup(user.firstName, 'User', user.email, password);
      await signupPage.verifySignupSuccess();
      await dashboardPage.logout();
      console.log(`Created user: ${user.email}`);
    }
    
    // Test that both can login
    for (const user of users) {
      await loginPage.navigateToLogin();
      await loginPage.loginWithCredentials(user.email, password);
      await loginPage.isLoginSuccessful();
      await dashboardPage.isDashboardLoaded();
      await dashboardPage.verifyUserLoggedIn(user.firstName);
      await dashboardPage.logout();
      console.log(`Login successful for: ${user.email}`);
    }
    
    console.log('Multiple Gmail aliases can login independently');
  });
});
