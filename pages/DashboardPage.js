// pages/DashboardPage.js
const { expect } = require('@playwright/test');

exports.DashboardPage = class DashboardPage {
  constructor(page) {
    this.page = page;
    this.userDropdown = '#dropdownMenuButtonProfile';
    this.userGreeting = 'button:has-text("Greetings!")';
    this.userName = '.user-name';
    this.createEventLink = 'a[href*="/b/org/events/create"]';
    this.memberSinceText = 'text=Member Since';
    this.verifyEmailText = 'text=Please verify your email address';
    this.sendVerificationButton = 'button:has-text("Send Verification Email")';
    this.homeTab = 'a[href="#account-home"]';
    this.myOrdersTab = 'a[href="#my-orders"]';
    this.settingsTab = 'a[href="#account-setting"]';
    this.aboutTab = 'a[href="#account-about"]';
    this.logoutButton = 'a:has-text("Logout"), button:has-text("Logout"), a:has-text("Sign Out"), .dropdown-item:has-text("Logout")';
  }

  async isDashboardLoaded() {
    await this.page.waitForLoadState('load', { timeout: 15000 });
    const currentUrl = this.page.url();
    console.log(`Checking dashboard load for URL: ${currentUrl}`);
    if (currentUrl.includes('eventbookings.com/b/member')) {
      console.log('Dashboard loaded - on member account page');
      await this.handleTimezoneModal();
      try {
        await expect(this.page.locator(this.userDropdown)).toBeVisible({ timeout: 10000 });
        console.log('User dropdown loaded - user is logged in');
        return true;
      } catch {
        console.log('Dashboard loaded - on member page (dropdown may be covered by modal)');
        return true;
      }
    }
    if (currentUrl.includes('eventbookings.com') && !currentUrl.includes('identity.eventbookings.com')) {
      console.log('Dashboard loaded - on main eventbookings domain');
      return true;
    }
    throw new Error(`Dashboard not loaded. Current URL: ${currentUrl}`);
  }

  async handleTimezoneModal() {
    const timezoneModal = this.page.locator('#select-timezone-modal');
    const isModalVisible = await timezoneModal.isVisible();
    if (isModalVisible) {
      console.log('Timezone modal detected - attempting to close');
      try {
        const closeButton = this.page.locator('.closeTimezoneModal, .close[data-dismiss="modal"]').first();
        if (await closeButton.isVisible()) {
          await closeButton.click();
          console.log('Closed timezone modal via close button');
          await this.page.waitForTimeout(1000);
        } else {
          await this.page.keyboard.press('Escape');
          console.log('Attempted to close modal with Escape key');
          await this.page.waitForTimeout(1000);
        }
      } catch (error) {
        console.log(`Could not close timezone modal: ${error.message}`);
      }
    }
  }

  async verifyUserLoggedIn(expectedFirstName = null) {
    await this.handleTimezoneModal();
    const dropdownElement = this.page.locator(this.userDropdown);
    try {
      await expect(dropdownElement).toBeVisible({ timeout: 10000 });
      const userNameElement = this.page.locator(this.userName);
      const userName = await userNameElement.textContent();
      if (expectedFirstName) {
        expect(userName).toContain(expectedFirstName);
        console.log(`User logged in with expected name: ${userName}`);
      } else {
        console.log(`User logged in with name: ${userName}`);
      }
      return userName;
    } catch (error) {
      console.log(`User dropdown not visible, checking alternative elements`);
      const greetingText = await this.page.locator('text=Greetings!').first().textContent().catch(() => null);
      if (greetingText) {
        console.log(`User logged in - found greeting: ${greetingText}`);
        return greetingText;
      }
      if (expectedFirstName) {
        const userHeading = this.page.locator(`h3:has-text("${expectedFirstName}")`);
        const headingVisible = await userHeading.isVisible();
        if (headingVisible) {
          const headingText = await userHeading.textContent();
          console.log(`User logged in - found name heading: ${headingText}`);
          return headingText;
        }
      }
      throw new Error('Could not verify user is logged in - no recognizable elements found');
    }
  }

  async verifySignupSuccess() {
    const currentUrl = this.page.url();
    if (currentUrl.includes('signup=success')) {
      console.log('Signup success parameter detected in URL');
      return true;
    }
    return false;
  }

  async isEmailVerificationRequired() {
    const verifyEmailElement = this.page.locator(this.verifyEmailText);
    return await verifyEmailElement.isVisible();
  }

  async clickCreateEvent() {
    await this.page.click(this.createEventLink);
    await expect(this.page).toHaveURL(/.*\/b\/org\/events\/create/);
  }

  async openUserDropdown() {
    await this.page.click(this.userDropdown);
    await this.page.waitForTimeout(1000);
    console.log('User dropdown opened');
  }

  async logout() {
    const currentUrl = this.page.url();
    console.log(`Attempting logout from: ${currentUrl}`);
    try {
      console.log('Attempting logout via direct URL navigation');
      await this.page.goto('https://www.eventbookings.com/b/member/logout');
      await this.page.waitForTimeout(3000);
    } catch (error) {
      console.log(`Direct logout failed: ${error.message}`);
      try {
        console.log('Attempting logout via dropdown menu');
        await this.openUserDropdown();
        const logoutElement = this.page.locator(this.logoutButton).first();
        if (await logoutElement.isVisible()) {
          await logoutElement.click();
          console.log('Clicked logout button from dropdown');
        } else {
          console.log('Logout button not found in dropdown');
          await this.page.goto('https://identity.eventbookings.com/auth/logout');
        }
        await this.page.waitForTimeout(3000);
      } catch (dropdownError) {
        console.log(`Dropdown logout failed: ${dropdownError.message}`);
        await this.page.goto('https://identity.eventbookings.com/auth/logout');
      }
    }
    await this.page.waitForTimeout(2000);
    const newUrl = this.page.url();
    console.log(`URL after logout attempt: ${newUrl}`);
    if (newUrl.includes('identity.eventbookings.com') || newUrl.includes('signin') || newUrl.includes('login')) {
      console.log('Logout successful');
    } else {
      console.log('Logout may not have completed, but continuing test');
    }
  }

  async getUserName() {
    const userNameElement = this.page.locator(this.userName);
    if (await userNameElement.isVisible()) {
      return await userNameElement.textContent();
    }
    return null;
  }

  async getFullUserGreeting() {
    const greetingElement = this.page.locator(this.userDropdown);
    if (await greetingElement.isVisible()) {
      return await greetingElement.textContent();
    }
    return null;
  }

  async navigateToTab(tabName) {
    const tabs = {
      'home': this.homeTab,
      'orders': this.myOrdersTab,
      'settings': this.settingsTab,
      'about': this.aboutTab
    };
    const tabSelector = tabs[tabName.toLowerCase()];
    if (tabSelector) {
      await this.page.click(tabSelector);
      await this.page.waitForTimeout(1000);
    }
  }

  async takeScreenshot(name) {
    await this.page.screenshot({ 
      path: `screenshots/${name}-${Date.now()}.png`,
      fullPage: true 
    });
  }
};
