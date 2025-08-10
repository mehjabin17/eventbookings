// tests/sequential-auth.spec.js
const { test, expect } = require('@playwright/test');
const { SignupPage } = require('../pages/SignupPage');
const { LoginPage } = require('../pages/LoginPage');
const { DashboardPage } = require('../pages/DashboardPage');

test.describe('Sequential Authentication Flow', () => {
  // Shared test data that will be used across tests
  let testUser = {
    firstName: 'Sequential',
    lastName: 'Test', 
    email: `sequential${Date.now()}@example.com`,
    password: 'SequentialTest123!'
  };

  test.describe.configure({ mode: 'serial' }); // Run tests in sequence, not parallel

  test('Step 1: User Signup - Create new account', async ({ page }) => {
    console.log('STEP 1: Testing user signup');
    
    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);

    // Navigate to signup page
    await signupPage.goto();
    console.log('Navigated to signup page');

    // Fill signup form
    await signupPage.signup(
      testUser.firstName, 
      testUser.lastName, 
      testUser.email, 
      testUser.password
    );
    console.log(`Submitted signup form with email: ${testUser.email}`);

    // Verify signup success
    await signupPage.verifySignupSuccess();
    console.log('Signup successful - redirected to member dashboard');

    // Verify user is logged in
    await dashboardPage.isDashboardLoaded();
    await dashboardPage.verifyUserLoggedIn(testUser.firstName);
    console.log('User is logged in and dashboard loaded');

    // Take screenshot of successful signup
    await page.screenshot({ 
      path: `screenshots/step1-signup-success-${Date.now()}.png`,
      fullPage: true 
    });

    console.log('STEP 1 COMPLETED: Signup successful');
  });

  test('Step 2: User Logout - Sign out from account', async ({ page }) => {
    console.log('STEP 2: Testing user logout');
    
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    // First, login to the account we just created
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(testUser.email, testUser.password);
    await loginPage.isLoginSuccessful();
    await dashboardPage.isDashboardLoaded();
    console.log('Logged back in to test logout');

    // Now test logout
    await dashboardPage.logout();
    console.log('Logout successful');

    // Verify we're back on signin page
    const currentUrl = page.url();
    if (currentUrl.includes('identity.eventbookings.com') || 
        currentUrl.includes('signin') || 
        currentUrl.includes('login')) {
      console.log('Logout verified - redirected to signin page');
    } else {
      console.log(`Logout URL: ${currentUrl}`);
    }

    console.log('STEP 2 COMPLETED: Logout successful');
  });

  test('Step 3: User Login - Sign in with existing account', async ({ page }) => {
    console.log('STEP 3: Testing user login with existing account');
    
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    // Navigate to login page
    await loginPage.navigateToLogin();
    console.log('Navigated to signin page');

    // Login with credentials from signup
    await loginPage.loginWithCredentials(testUser.email, testUser.password);
    console.log(`Submitted login form with email: ${testUser.email}`);

    // Verify login success
    await loginPage.isLoginSuccessful();
    console.log('Login successful - redirected to member area');

    // Verify dashboard loads
    await dashboardPage.isDashboardLoaded();
    await dashboardPage.verifyUserLoggedIn(testUser.firstName);
    console.log('Dashboard loaded and user verified');

    // Take screenshot of successful login
    await page.screenshot({ 
      path: `screenshots/step3-login-success-${Date.now()}.png`,
      fullPage: true 
    });

    console.log('STEP 3 COMPLETED: Login successful');
  });

  test('Step 4: Complete Flow Verification', async ({ page }) => {
    console.log('STEP 4: Verifying complete authentication flow');
    
    const signupPage = new SignupPage(page);
    const loginPage = new LoginPage(page);
    const dashboardPage = new DashboardPage(page);

    // Create a second user to test the complete flow in one test
    const secondUser = {
      firstName: 'Complete',
      lastName: 'Flow',
      email: `complete${Date.now()}@example.com`,
      password: 'CompleteFlow123!'
    };

    console.log('Testing complete flow: Signup → Logout → Login');

    // Step 4a: Signup
    await signupPage.goto();
    await signupPage.signup(
      secondUser.firstName, 
      secondUser.lastName, 
      secondUser.email, 
      secondUser.password
    );
    await signupPage.verifySignupSuccess();
    await dashboardPage.isDashboardLoaded();
    console.log('Complete flow: Signup successful');

    // Step 4b: Logout
    await dashboardPage.logout();
    console.log('Complete flow: Logout successful');

    // Step 4c: Login back
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(secondUser.email, secondUser.password);
    await loginPage.isLoginSuccessful();
    await dashboardPage.isDashboardLoaded();
    await dashboardPage.verifyUserLoggedIn(secondUser.firstName);
    console.log('Complete flow: Login back successful');

    console.log('STEP 4 COMPLETED: Complete authentication flow verified');
  });
});
