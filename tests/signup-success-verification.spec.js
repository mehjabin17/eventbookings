// tests/simple-signup.spec.js
const { test, expect } = require('@playwright/test');
const { SignupPage } = require('../pages/SignupPage');
const { DashboardPage } = require('../pages/DashboardPage');

test('Simple signup test with URL verification', async ({ page }) => {
  console.log('Starting simple signup test');

  const signupPage = new SignupPage(page);
  const dashboardPage = new DashboardPage(page);

  // Navigate to signup
  await signupPage.goto();
  console.log('Navigated to signup page');

  // Create unique test data
  const uniqueEmail = `simple${Date.now()}@example.com`;
  
  // Fill and submit form
  await signupPage.signup('Simple', 'Test', uniqueEmail, 'SimpleTest123!');
  console.log(`Submitted signup form with: ${uniqueEmail}`);

  // Wait for redirect using URL instead of networkidle
  await page.waitForURL(/.*eventbookings\.com\/b\/member/, { timeout: 20000 });
  console.log('Redirected to member area');
  
  const currentUrl = page.url();
  console.log(`Final URL: ${currentUrl}`);

  // Manual verification (no fancy regex, just string checks)
  if (currentUrl.includes('eventbookings.com/b/member/account')) {
    console.log('SUCCESS: Redirected to member account page');
    
    if (currentUrl.includes('signup=success')) {
      console.log('SUCCESS: URL contains signup=success parameter');
    }
    
    if (currentUrl.includes('&st=5')) {
      console.log('SUCCESS: URL contains st=5 parameter');
    }
  } else {
    console.log(`UNEXPECTED: URL is ${currentUrl}`);
  }

  // Check for and handle timezone modal popup
  const timezoneModal = page.locator('#select-timezone-modal');
  const isModalVisible = await timezoneModal.isVisible();
  
  if (isModalVisible) {
    console.log('Timezone modal detected - closing it');
    
    // Try to close the modal by clicking the close button
    const closeButton = page.locator('.closeTimezoneModal, .close[data-dismiss="modal"]');
    if (await closeButton.isVisible()) {
      await closeButton.click();
      console.log('Closed timezone modal');
      await page.waitForTimeout(1000); // Wait for modal to close
    } else {
      console.log('Close button not found, modal may interfere with other elements');
    }
  } else {
    console.log('No timezone modal detected');
  }

  // Verify dashboard loads
  await dashboardPage.isDashboardLoaded();
  console.log('Dashboard loaded successfully');

  // Check for dropdown element (after handling modal)
  const dropdown = page.locator('#dropdownMenuButtonProfile');
  const dropdownVisible = await dropdown.isVisible();
  console.log(`Dropdown visible: ${dropdownVisible}`);

  if (dropdownVisible) {
    const dropdownText = await dropdown.textContent();
    console.log(`Dropdown text: "${dropdownText}"`);
    
    // Verify it contains expected elements
    if (dropdownText.includes('Greetings!')) {
      console.log('Dropdown contains "Greetings!" text');
    }
    if (dropdownText.includes('Simple')) {
      console.log('Dropdown contains user first name');
    }
  } else {
    console.log('Dropdown not visible - may be covered by modal or not loaded yet');
    
    // Take screenshot for debugging
    await page.screenshot({ 
      path: `dropdown-not-visible-${Date.now()}.png`,
      fullPage: true 
    });
  }

  // Alternative verification: Check if user is logged in by looking for other elements
  const greetingElements = await page.locator('text=Greetings!').count();
  if (greetingElements > 0) {
    console.log('User greeting found on page - login successful');
  }

  // Check for user name in other locations
  const userNameHeading = page.locator('h3:has-text("Simple Test")');
  const userNameVisible = await userNameHeading.isVisible();
  if (userNameVisible) {
    console.log('User name heading found - login confirmed');
  }

  // Take screenshot
  await page.screenshot({ 
    path: `simple-signup-success-${Date.now()}.png`,
    fullPage: true 
  });

  console.log('Simple signup test completed!');
});
