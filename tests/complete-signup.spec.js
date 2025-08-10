// tests/complete-signup.spec.js
const { test, expect } = require('@playwright/test');
const { SignupPage } = require('../pages/SignupPage');
const { DashboardPage } = require('../pages/DashboardPage');
const { LoginPage } = require('../pages/LoginPage');
const { EmailHelper, TestData } = require('../utils/helpers');

test.describe('@signup Complete Signup Flow Tests', () => {
  
  test('Sign up using Gmail aliasing with unique email', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);
    
    // Use Gmail aliasing from .env file
    const uniqueEmail = EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'signup');
    const password = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    console.log(`Using Gmail alias: ${uniqueEmail}`);
    
    await signupPage.goto();
    await signupPage.signup('Gmail', 'User', uniqueEmail, password);
    
    // Verify user is automatically logged in after signup
    await signupPage.verifySignupSuccess();
    await dashboardPage.isDashboardLoaded();
    await dashboardPage.verifyUserLoggedIn('Gmail');
    
    // Add visual screenshot after successful signup
    await page.screenshot({ 
      path: `screenshots/signup-success-gmail-alias-${Date.now()}.png`,
      fullPage: true 
    });
    
    console.log('Signup with Gmail aliasing successful');
  });

  test('User is automatically logged in after signup, can logout and log back in', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);
    const loginPage = new LoginPage(page);
    
    // Create unique email and password from .env
    const uniqueEmail = EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'autologin');
    const password = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    // Step 1: Signup
    await signupPage.goto();
    await signupPage.signup('Auto', 'Login', uniqueEmail, password);
    
    // Verify user is automatically logged in
    await signupPage.verifySignupSuccess();
    await dashboardPage.isDashboardLoaded();
    await dashboardPage.verifyUserLoggedIn('Auto');
    console.log('User automatically logged in after signup');
    
    // Step 2: Logout
    await dashboardPage.logout();
    console.log('User logged out successfully');
    
    // Step 3: Log back in
    await loginPage.navigateToLogin();
    await loginPage.loginWithCredentials(uniqueEmail, password);
    await loginPage.isLoginSuccessful();
    await dashboardPage.isDashboardLoaded();
    await dashboardPage.verifyUserLoggedIn('Auto');
    console.log('User logged back in successfully');
    
    // Visual screenshot after complete flow
    await page.screenshot({ 
      path: `screenshots/complete-flow-${Date.now()}.png`,
      fullPage: true 
    });
  });

  test('Signup with already used email alias should show error', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);
    
    // Use same email alias twice
    const duplicateEmail = EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'duplicate');
    const password = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    // First signup with the email
    await signupPage.goto();
    await signupPage.signup('First', 'User', duplicateEmail, password);
    await signupPage.verifySignupSuccess();
    await dashboardPage.isDashboardLoaded();
    
    // Logout
    await dashboardPage.logout();
    
    // Try to signup again with same email alias
    await signupPage.goto();
    await signupPage.signup('Second', 'User', duplicateEmail, password);
    
    // Should stay on signup page with error
    await page.waitForTimeout(2000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signup');
    console.log('Duplicate email correctly rejected');
  });

  // Test all weak password scenarios
  const weakPasswords = EmailHelper.generateWeakPasswords();
  weakPasswords.forEach(({ password, issues }) => {
    test(`Weak password validation: ${issues.join(', ')}`, async ({ page }) => {
      const signupPage = new SignupPage(page);
      const uniqueEmail = EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'weak');
      
      await signupPage.goto();
      await signupPage.signupWithPasswordValidation('Weak', 'Pass', uniqueEmail, password);
      
      // Should stay on signup page
      await page.waitForTimeout(1000);
      const currentUrl = page.url();
      expect(currentUrl).toContain('signup');
      console.log(`Weak password "${password}" correctly rejected for: ${issues.join(', ')}`);
    });
  });

  test('Multiple Gmail aliases from same base email work independently', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);
    
    // Generate multiple aliases from .env base email
    const aliases = EmailHelper.generateMultipleAliases(process.env.TEST_EMAIL, 3);
    const password = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    for (let i = 0; i < aliases.length; i++) {
      const email = aliases[i];
      const firstName = `User${i + 1}`;
      
      console.log(`Testing alias ${i + 1}: ${email}`);
      
      await signupPage.goto();
      await signupPage.signup(firstName, 'Test', email, password);
      await signupPage.verifySignupSuccess();
      await dashboardPage.isDashboardLoaded();
      await dashboardPage.verifyUserLoggedIn(firstName);
      
      console.log(`Alias ${i + 1} signup successful`);
      
      // Logout before next iteration
      if (i < aliases.length - 1) {
        await dashboardPage.logout();
      }
    }
    
    // Final screenshot
    await page.screenshot({ 
      path: `screenshots/multiple-aliases-final-${Date.now()}.png`,
      fullPage: true 
    });
    
    console.log('All Gmail aliases worked independently');
  });

  test('Visual verification - screenshot after successful signup', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);
    
    const uniqueEmail = EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'visual');
    const password = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    await signupPage.goto();
    
    // Take screenshot before signup
    await page.screenshot({ 
      path: `screenshots/before-signup-${Date.now()}.png`,
      fullPage: true 
    });
    
    await signupPage.signup('Visual', 'Test', uniqueEmail, password);
    await signupPage.verifySignupSuccess();
    await dashboardPage.isDashboardLoaded();
    
    // Take screenshot after successful signup
    await page.screenshot({ 
      path: `screenshots/after-successful-signup-${Date.now()}.png`,
      fullPage: true 
    });
    
    // Take screenshot of user dropdown
    await dashboardPage.openUserDropdown();
    await page.screenshot({ 
      path: `screenshots/user-dropdown-after-signup-${Date.now()}.png`,
      fullPage: false 
    });
    
    console.log('Visual screenshots captured for successful signup');
  });

  test('Invalid email formats validation', async ({ page }) => {
    const signupPage = new SignupPage(page);
    const password = process.env.TEST_PASSWORD || TestData.validUser.password;
    
    const invalidEmails = TestData.invalidEmails;
    
    for (const invalidEmail of invalidEmails) {
      await signupPage.goto();
      await signupPage.signup('Invalid', 'Email', invalidEmail, password);
      
      // Should stay on signup page
      await page.waitForTimeout(1000);
      const currentUrl = page.url();
      expect(currentUrl).toContain('signup');
      console.log(`Invalid email "${invalidEmail}" correctly rejected`);
    }
  });

  test('Empty form submission validation', async ({ page }) => {
    const signupPage = new SignupPage(page);
    
    await signupPage.goto();
    await signupPage.submitForm();
    
    // Should stay on signup page
    await page.waitForTimeout(1000);
    const currentUrl = page.url();
    expect(currentUrl).toContain('signup');
    console.log('Empty form submission correctly rejected');
  });
});
