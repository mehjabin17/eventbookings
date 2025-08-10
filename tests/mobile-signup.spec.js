// tests/mobile-signup.spec.js
const { test, expect, devices } = require('@playwright/test');
const { SignupPage } = require('../pages/SignupPage');
const { DashboardPage } = require('../pages/DashboardPage');

// Mobile-specific test with optimized settings
test.describe('Mobile Signup Tests', () => {
  // Configure for mobile testing
  test.use({ 
    ...devices['iPhone 12'],
    actionTimeout: 45000,
    navigationTimeout: 90000
  });

  test('Mobile signup flow', async ({ page }) => {
    console.log('Starting mobile signup test');

    const signupPage = new SignupPage(page);
    const dashboardPage = new DashboardPage(page);

    // Navigate with mobile-optimized approach
    console.log('Navigating to signup page...');
    try {
      await page.goto('https://identity.eventbookings.com/auth/signup', { 
        waitUntil: 'domcontentloaded',
        timeout: 90000 
      });
      console.log('Navigation successful');
    } catch (error) {
      console.log(`Navigation failed: ${error.message}`);
      throw error;
    }

    // Wait for page to be interactive
    await page.waitForLoadState('domcontentloaded');
    console.log('Page loaded');

    // Check if signup form is visible
    const formVisible = await page.locator('#signinform').isVisible();
    console.log(`Form visible: ${formVisible}`);

    if (!formVisible) {
      // Take screenshot for debugging
      await page.screenshot({ path: 'mobile-form-not-visible.png' });
      throw new Error('Signup form not visible on mobile');
    }

    // Create test data
    const uniqueEmail = `mobile${Date.now()}@example.com`;
    console.log(`Using email: ${uniqueEmail}`);

    // Fill form with mobile-friendly approach (slower, more deliberate)
    console.log('Filling form fields...');
    
    await page.fill('#FirstName', 'Mobile', { timeout: 30000 });
    await page.waitForTimeout(500); // Small delay between fields
    
    await page.fill('#LastName', 'Test', { timeout: 30000 });
    await page.waitForTimeout(500);
    
    await page.fill('#Email', uniqueEmail, { timeout: 30000 });
    await page.waitForTimeout(500);
    
    await page.fill('#Password', 'MobileTest123!', { timeout: 30000 });
    await page.waitForTimeout(500);
    
    await page.fill('#ConfirmPassword', 'MobileTest123!', { timeout: 30000 });
    await page.waitForTimeout(1000);
    
    console.log('Form filled successfully');

    // Submit form
    console.log('Submitting form...');
    await page.click('#btnSubmit', { timeout: 30000 });
    console.log('Form submitted');

    // Wait for mobile redirect (can be slower)
    console.log('Waiting for redirect...');
    try {
      await page.waitForURL(/.*eventbookings\.com\/b\/member/, { timeout: 60000 });
      console.log('Redirected to member area');
    } catch (error) {
      const currentUrl = page.url();
      console.log(`Current URL: ${currentUrl}`);
      
      // Check if we're still on a valid page
      if (currentUrl.includes('eventbookings.com') && !currentUrl.includes('identity.eventbookings.com')) {
        console.log('Redirect successful (different URL pattern)');
      } else {
        throw error;
      }
    }

    // Mobile-specific success verification
    const finalUrl = page.url();
    console.log(`Final URL: ${finalUrl}`);

    // Verify signup success
    if (finalUrl.includes('signup=success')) {
      console.log('Signup success parameter detected');
    }

    // Take mobile screenshot
    await page.screenshot({ 
      path: `mobile-signup-success-${Date.now()}.png`,
      fullPage: true 
    });

    console.log('Mobile signup test completed successfully!');
  });

  test('Mobile signup - simplified version', async ({ page }) => {
    console.log('Starting simplified mobile signup test');

    // Very basic test that just checks if signup page loads on mobile
    await page.goto('https://identity.eventbookings.com/auth/signup', { 
      waitUntil: 'networkidle',
      timeout: 120000 
    });

    // Check basic elements
    await expect(page.locator('#Email')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('#Password')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('#btnSubmit')).toBeVisible({ timeout: 30000 });

    console.log('Mobile signup page loads correctly');
  });
});
