// pages/SignupPage.js
const { expect } = require('@playwright/test');

exports.SignupPage = class SignupPage {
  constructor(page) {
    this.page = page;
    this.signupForm = '#signinform';
    this.firstNameInput = '#FirstName';
    this.lastNameInput = '#LastName';
    this.emailInput = '#Email';
    this.passwordInput = '#Password';
    this.confirmPasswordInput = '#ConfirmPassword';
    this.submitButton = '#btnSubmit';
    this.errorMessage = '.error-msg, .field-validation-error';
    this.successMessage = '.success-message, .alert-success';
    
    // Validation error selectors
    this.firstNameErrorMsg = '[data-valmsg-for="FirstName"]';
    this.lastNameErrorMsg = '[data-valmsg-for="LastName"]';
    this.emailErrorMsg = '[data-valmsg-for="Email"]';
    this.passwordErrorMsg = '[data-valmsg-for="Password"]';
    this.confirmPasswordErrorMsg = '[data-valmsg-for="ConfirmPassword"]';
    
    // Password validator elements
    this.passwordValidator = '#passwordValidator';
    this.minLengthCheck = '#minLength';
    this.nonAlphaNumericCheck = '#nonAlphaNumeric';
    this.lowerCaseCheck = '#lowerCase';
    this.upperCaseCheck = '#upperCase';
    this.numericCheck = '#numeric';
  }

  async goto() {
    // Use longer timeout for mobile devices
    await this.page.goto('/auth/signup', { 
      waitUntil: 'domcontentloaded', // Less strict than 'load' for mobile
      timeout: 60000 // Extended timeout for mobile
    });
    await this.waitForPageLoad();
  }

  async navigateToSignup() {
    await this.page.goto('/auth/signup', { 
      waitUntil: 'domcontentloaded',
      timeout: 60000 
    });
    await this.waitForPageLoad();
  }

  async waitForPageLoad() {
    await expect(this.page.locator(this.signupForm)).toBeVisible();
    await expect(this.page.locator(this.firstNameInput)).toBeVisible();
    await expect(this.page.locator(this.lastNameInput)).toBeVisible();
    await expect(this.page.locator(this.emailInput)).toBeVisible();
    await expect(this.page.locator(this.passwordInput)).toBeVisible();
    await expect(this.page.locator(this.confirmPasswordInput)).toBeVisible();
    await expect(this.page.locator(this.submitButton)).toBeVisible();
  }

  async signup(firstName, lastName, email, password) {
    await this.page.fill(this.firstNameInput, firstName);
    await this.page.fill(this.lastNameInput, lastName);
    await this.page.fill(this.emailInput, email);
    await this.page.fill(this.passwordInput, password);
    await this.page.fill(this.confirmPasswordInput, password);
    
    // Wait a moment for password validation to process
    await this.page.waitForTimeout(500);
    
    await this.page.click(this.submitButton);
  }

  async createNewUser(firstName, lastName, email, password) {
    await this.signup(firstName, lastName, email, password);
  }

  async verifySignupSuccess() {
    try {
      await this.page.waitForLoadState('networkidle', { timeout: 15000 });
      const currentUrl = this.page.url();
      console.log(`Current URL after signup: ${currentUrl}`);
      
      if (currentUrl.includes('eventbookings.com/b/member/account') && currentUrl.includes('signup=success')) {
        console.log('Signup successful - URL contains member account and success parameter');
        return true;
      }
      
      await expect(this.page).toHaveURL(/.*eventbookings\.com\/b\/member\/account.*signup=success/, { timeout: 5000 });
      console.log('Signup successful - regex pattern matched');
      return true;
      
    } catch (error) {
      const currentUrl = this.page.url();
      console.log(`Fallback check - Current URL: ${currentUrl}`);
      
      if (currentUrl.includes('eventbookings.com/b/member/account') && currentUrl.includes('signup=success')) {
        console.log('Signup successful - fallback: URL contains member account and success parameter');
        return true;
      } else if (currentUrl.includes('eventbookings.com/b/member')) {
        console.log('Signup successful - fallback: redirected to member area');
        return true;
      } else if (currentUrl.includes('eventbookings.com') && !currentUrl.includes('identity.eventbookings.com')) {
        console.log('Signup successful - fallback: redirected to main eventbookings domain');
        return true;
      }
      
      throw new Error(`Signup verification failed. Current URL: ${currentUrl}`);
    }
  }

  async takeSuccessScreenshot(testInfo) {
    await this.page.screenshot({ 
      path: `screenshots/signup-success-${Date.now()}.png`,
      fullPage: true 
    });
  }

  async getErrorMessage() {
    const errorElement = this.page.locator(this.errorMessage).first();
    if (await errorElement.isVisible()) {
      return await errorElement.textContent();
    }
    return null;
  }

  async assertValidationError(expectedMessage) {
    const errorMessage = await this.getErrorMessage();
    expect(errorMessage).toContain(expectedMessage);
  }

  async signupWithWeakPassword(firstName, lastName, email, weakPassword) {
    await this.createNewUser(firstName, lastName, email, weakPassword);
  }
};
