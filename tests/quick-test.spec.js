// quick-test.spec.js
const { test, expect } = require('@playwright/test');

test('Quick test - Check signin page loads', async ({ page }) => {
  await page.goto('https://identity.eventbookings.com/auth/signin');
  
  // Take a screenshot to see what we're working with
  await page.screenshot({ path: 'signin-page.png', fullPage: true });
  
  // Check if basic elements exist
  await expect(page.locator('#Email')).toBeVisible();
  await expect(page.locator('#Password')).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeVisible();
  
  console.log('Signin page loads correctly');
  console.log('Email input found');
  console.log('Password input found');
  console.log('Submit button found');
});

test('Quick test - Check signup page loads', async ({ page }) => {
  await page.goto('https://identity.eventbookings.com/auth/signup');
  
  // Take a screenshot
  await page.screenshot({ path: 'signup-page.png', fullPage: true });
  
  // Check if form elements exist (these might be different)
  const emailExists = await page.locator('#Email').isVisible().catch(() => false);
  const firstNameExists = await page.locator('#FirstName').isVisible().catch(() => false);
  const lastNameExists = await page.locator('#LastName').isVisible().catch(() => false);
  
  console.log(`Email field exists: ${emailExists}`);
  console.log(`FirstName field exists: ${firstNameExists}`);
  console.log(`LastName field exists: ${lastNameExists}`);
  
  // Print current URL to confirm we're on the right page
  console.log(`Current URL: ${page.url()}`);
});
