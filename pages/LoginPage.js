// pages/LoginPage.js
const { expect } = require('@playwright/test');

exports.LoginPage = class LoginPage {
  constructor(page) {
    this.page = page;
    this.signinForm = '#signinform';
    this.emailInput = '#Email';
    this.passwordInput = '#Password';
    this.loginButton = 'button[type="submit"]';
    this.rememberMeCheckbox = 'input[name="rememberMe"]';
    this.errorMessage = '.error-msg, .field-validation-error, .alert-danger';
    this.forgotPasswordLink = 'a[href*="forgotpassword"]';
    this.emailErrorMsg = '[data-valmsg-for="Email"]';
    this.passwordErrorMsg = '[data-valmsg-for="Password"]';
  }

  async navigateToLogin() {
    await this.page.goto('/auth/signin', { 
      waitUntil: 'domcontentloaded',
      timeout: 60000 
    });
    await this.waitForPageLoad();
  }

  async waitForPageLoad() {
    await expect(this.page.locator(this.signinForm)).toBeVisible();
    await expect(this.page.locator(this.emailInput)).toBeVisible();
    await expect(this.page.locator(this.passwordInput)).toBeVisible();
    await expect(this.page.locator(this.loginButton)).toBeVisible();
  }

  async loginWithCredentials(email, password, rememberMe = false) {
    await this.page.fill(this.emailInput, email);
    await this.page.fill(this.passwordInput, password);
    
    if (rememberMe) {
      await this.page.check(this.rememberMeCheckbox);
    }
    
    await this.page.click(this.loginButton);
  }

  async isLoginSuccessful() {
    try {
      await this.page.waitForLoadState('networkidle', { timeout: 15000 });
      await expect(this.page).toHaveURL(/.*eventbookings\.com\/b\/member/, { timeout: 20000 });
      console.log('Login successful - redirected to member account area');
      return true;
    } catch (error) {
      console.log(`Current URL after login: ${this.page.url()}`);
      const currentUrl = this.page.url();
      if (currentUrl.includes('eventbookings.com') && !currentUrl.includes('identity.eventbookings.com')) {
        console.log('Login successful - redirected to main eventbookings domain');
        return true;
      }
      throw new Error(`Login verification failed. Current URL: ${currentUrl}`);
    }
  }

  async getErrorMessage() {
    const emailError = this.page.locator(this.emailErrorMsg);
    const passwordError = this.page.locator(this.passwordErrorMsg);
    
    if (await emailError.isVisible() && !(await emailError.hasClass('field-validation-valid'))) {
      return await emailError.textContent();
    }
    
    if (await passwordError.isVisible() && !(await passwordError.hasClass('field-validation-valid'))) {
      return await passwordError.textContent();
    }
    
    const errorElement = this.page.locator(this.errorMessage).first();
    if (await errorElement.isVisible()) {
      return await errorElement.textContent();
    }
    
    return null;
  }

  async assertValidationError(expectedMessage) {
    await this.page.waitForTimeout(1000);
    const errorMessage = await this.getErrorMessage();
    if (errorMessage) {
      expect(errorMessage.toLowerCase()).toContain(expectedMessage.toLowerCase());
    } else {
      expect(this.page.url()).toContain('signin');
    }
  }

  async submitEmptyForm() {
    await this.page.click(this.loginButton);
    await this.page.waitForTimeout(1000);
  }

  async isFormElementsVisible() {
    await expect(this.page.locator(this.signinForm)).toBeVisible();
    await expect(this.page.locator(this.emailInput)).toBeVisible();
    await expect(this.page.locator(this.passwordInput)).toBeVisible();
    await expect(this.page.locator(this.loginButton)).toBeVisible();
    await expect(this.page.locator(this.forgotPasswordLink)).toBeVisible();
    return true;
  }

  async clickForgotPassword() {
    await this.page.click(this.forgotPasswordLink);
  }
};
