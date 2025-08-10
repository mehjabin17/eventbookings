# EventBookings Playwright E2E Test Suite

A comprehensive end-to-end testing solution for EventBookings authentication flows using Playwright with JavaScript and the Page Object Model pattern.

## 🎯 Project Overview

This test suite automates critical user authentication workflows for the EventBookings platform, including user registration, login/logout functionality, form validation testing, and multi-browser compatibility testing. The suite implements Gmail aliasing for efficient test data management and provides visual documentation through automated screenshots.

**Key Features:**
- **Page Object Model (POM)** architecture for maintainable tests
- **Dynamic Gmail aliasing** using a single base email account
- **Data-driven testing** with comprehensive validation scenarios
- **Cross-browser testing** (Chromium, Firefox, WebKit, Mobile)
- **Visual documentation** with automated screenshot capture
- **Environment-based configuration** using `.env` files
- **Sequential and parallel test execution** support

## 🏗️ Project Structure

```
eventbookings-playwright-tests/
├── .env                              # Environment variables (credentials, URLs)
├── .gitignore                        # Git ignore rules
├── package.json                      # Project dependencies and scripts
├── playwright.config.js              # Playwright configuration
├── README.md                         # Project documentation
├── pages/                            # Page Object Model files
│   ├── LoginPage.js                  # Login page interactions and validations
│   ├── SignupPage.js                 # Signup page interactions and validations
│   └── DashboardPage.js              # Member dashboard interactions
├── tests/                            # Test specification files
│   ├── complete-login.spec.js        # ✅ Comprehensive login flow tests (10.8KB)
│   ├── complete-signup.spec.js       # ✅ Comprehensive signup flow tests (8.5KB)
│   ├── data/                         # Test data configurations
│   ├── login.spec.js                 # 📋 Basic login tests (5.6KB)
│   ├── mobile-signup.spec.js         # 📱 Mobile-specific signup tests (0KB - placeholder)
│   ├── quick-test.spec.js            # ⚡ Quick verification tests (1.6KB)
│   ├── sequential-auth.spec.js       # 🔄 Sequential authentication flow (5.7KB)
│   ├── signup-success-verification.spec.js # ✅ Signup success validation (4.2KB)
│   └── signup.spec.js                # 📋 Basic signup tests (6.7KB)
├── utils/                            # Utility functions and helpers
│   └── helpers.js                    # Email generation, test data, utilities
├── screenshots/                      # Generated screenshots (auto-created)
├── test-results/                     # Test execution results (auto-created)
└── playwright-report/                # HTML test reports (auto-created)
```

## 📁 Detailed File Descriptions

### **Core Test Files**

#### `complete-login.spec.js` (10,808 bytes) - **PRIMARY LOGIN TESTS**
**Purpose**: Comprehensive login flow testing covering all requirements
**Features**:
- ✅ Login page element visibility validation
- ✅ Valid credential authentication with signup-created accounts
- ✅ Empty form submission validation
- ✅ Invalid email format testing (including "abc.com" example)
- ✅ Wrong password validation
- ✅ Non-existing user validation
- ✅ Remember me functionality testing
- ✅ Forgot password link validation
- ✅ Data-driven negative testing with 5+ scenarios
- ✅ Visual documentation with screenshots
- ✅ Uses `.env` credentials and Gmail aliasing

#### `complete-signup.spec.js` (8,502 bytes) - **PRIMARY SIGNUP TESTS**
**Purpose**: Comprehensive signup flow testing covering all requirements
**Features**:
- ✅ Gmail aliasing with unique email generation
- ✅ Automatic login verification after signup
- ✅ Logout and login-back functionality
- ✅ Duplicate email alias validation
- ✅ Weak password validation (8 different scenarios)
- ✅ Visual screenshots after successful signup
- ✅ Multiple Gmail aliases from same base email
- ✅ Invalid email format validation
- ✅ Empty form submission validation
- ✅ Uses `.env` credentials throughout

#### `sequential-auth.spec.js` (5,661 bytes) - **SEQUENTIAL FLOW TESTS**
**Purpose**: Step-by-step authentication flow testing
**Features**:
- 🔄 Step 1: User Signup
- 🔄 Step 2: User Logout  
- 🔄 Step 3: User Login
- 🔄 Step 4: Complete Flow Verification
- 📊 Serial execution mode (tests run in order)
- 📈 Shared test data across steps
- 🎯 End-to-end user journey validation

#### `signup-success-verification.spec.js` (4,199 bytes) - **SUCCESS VALIDATION**
**Purpose**: Detailed verification of signup success indicators
**Features**:
- 🔍 URL parameter validation (`signup=success&st=5`)
- 🔍 User dropdown element detection (`#dropdownMenuButtonProfile`)
- 🔍 Timezone modal handling
- 🔍 Alternative success verification methods
- 📸 Debug screenshots for troubleshooting

### **Legacy/Basic Test Files**

#### `login.spec.js` (5,609 bytes) - **BASIC LOGIN TESTS**
**Purpose**: Original login tests (superseded by complete-login.spec.js)
**Features**:
- Basic login functionality
- Simple validation tests
- Data-driven testing examples
- User creation in beforeAll hook

#### `signup.spec.js` (6,709 bytes) - **BASIC SIGNUP TESTS**  
**Purpose**: Original signup tests (superseded by complete-signup.spec.js)
**Features**:
- Basic signup functionality
- Password validation tests
- Gmail aliasing examples
- Screenshot capture

#### `quick-test.spec.js` (1,622 bytes) - **QUICK VERIFICATION**
**Purpose**: Fast verification that basic pages load
**Features**:
- ⚡ Quick signup page load test
- ⚡ Basic element visibility checks
- ⚡ Simple form interaction testing
- 🔧 Debugging and troubleshooting helper

#### `mobile-signup.spec.js` (0 bytes) - **MOBILE PLACEHOLDER**
**Purpose**: Mobile-specific testing (currently empty placeholder)
**Intended Features**:
- 📱 Mobile device emulation
- 📱 Touch interaction testing
- 📱 Mobile-specific timeouts
- 📱 Responsive design validation

### **Page Object Model Files**

#### `pages/LoginPage.js`
**Purpose**: Login page interactions and validations
**Methods**:
- `navigateToLogin()` - Navigate to signin page
- `loginWithCredentials(email, password, rememberMe)` - Perform login
- `isLoginSuccessful()` - Verify successful login
- `submitEmptyForm()` - Test empty form submission
- `assertValidationError(message)` - Validate error messages
- `clickForgotPassword()` - Test forgot password link

#### `pages/SignupPage.js`
**Purpose**: Signup page interactions and validations  
**Methods**:
- `goto()` / `navigateToSignup()` - Navigate to signup page
- `signup(firstName, lastName, email, password)` - Perform signup
- `verifySignupSuccess()` - Verify successful signup and redirect
- `signupWithPasswordValidation()` - Test password validation
- `takeSuccessScreenshot()` - Capture success screenshots
- `assertValidationError(message)` - Validate error messages

#### `pages/DashboardPage.js`
**Purpose**: Member dashboard interactions
**Methods**:
- `isDashboardLoaded()` - Verify dashboard loads correctly
- `verifyUserLoggedIn(expectedName)` - Confirm user authentication
- `handleTimezoneModal()` - Handle timezone selection popup
- `logout()` - Perform logout operation
- `openUserDropdown()` - Open user menu dropdown
- `clickCreateEvent()` - Navigate to event creation

### **Utility Files**

#### `utils/helpers.js`
**Purpose**: Shared utilities and test data
**Classes**:
- `EmailHelper` - Gmail aliasing and email generation
  - `generateUniqueEmail()` - Create unique test emails
  - `generateGmailAlias()` - Gmail + syntax aliasing
  - `generateMultipleAliases()` - Bulk alias creation
  - `generateWeakPasswords()` - Invalid password test data
  - `generateInvalidEmails()` - Invalid email test data
- `TestData` - Static test data and configurations

## 🚀 Setup Instructions

### Prerequisites
- **Node.js** (version 14 or higher)
- **npm** or yarn package manager
- **Gmail account** for aliasing (recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd eventbookings-playwright-tests
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Playwright browsers**
   ```bash
   npx playwright install
   ```

4. **Configure environment variables**
   
   Create a `.env` file in the project root:
   ```env
   BASE_URL=https://identity.eventbookings.com
   TEST_EMAIL=your-gmail-account@gmail.com
   TEST_PASSWORD=YourStrongPassword123!
   HEADLESS=true
   ```

   **⚠️ Important Gmail Setup:**
   - Use a **real Gmail address** for `TEST_EMAIL`
   - The password must meet EventBookings requirements:
     - At least 8 characters
     - Contains uppercase letter
     - Contains lowercase letter  
     - Contains number
     - Contains special character
   - All test emails will use Gmail aliasing: `your-email+test123@gmail.com`
   - All aliases deliver to your single Gmail inbox but create separate accounts

## 🎮 Running Tests

### **Recommended Test Execution Order**

#### **Option 1: Run Comprehensive Tests (RECOMMENDED)**
```bash
# Run complete signup tests (all requirements)
npm run test -- complete-signup.spec.js --headed

# Run complete login tests (all requirements)  
npm run test -- complete-login.spec.js --headed

# Run sequential authentication flow
npm run test:sequential --headed
```

#### **Option 2: Quick Verification**
```bash
# Quick smoke test
npm run test:quick --headed

# Basic functionality test
npm run test:simple --headed
```

### **Test Execution Commands**

#### **By Test Type**
```bash
# All signup-related tests
npm run test:signup

# All login-related tests  
npm run test:login

# Complete authentication flows
npm run test:complete-flow

# Validation and negative tests
npm run test:validation
```

#### **By Browser**
```bash
# Desktop browsers
npm run test:chromium
npm run test:firefox  
npm run test:webkit

# Mobile browsers
npm run test:mobile
npm run test:mobile-safari
```

#### **Execution Modes**
```bash
# Headed mode (see browser)
npm run test:headed

# Debug mode (step through)
npm run test:debug

# UI mode (interactive)
npm run test:ui

# Parallel execution
npm run test:parallel

# Sequential execution  
npm run test:sequential
```

#### **Specific Test Files**
```bash
# Run specific test file
npx playwright test complete-signup.spec.js

# Run with pattern matching
npx playwright test --grep "Gmail aliasing"

# Run single test
npx playwright test --grep "Valid signup with unique email"
```

## 📊 Test Reports and Results

### **Viewing Reports**
```bash
# Open HTML report
npm run report

# Show specific results
npx playwright show-report
```

### **Generated Artifacts**
- **Screenshots**: `screenshots/` - Visual documentation of test execution
- **Videos**: `test-results/` - Recordings of failed tests  
- **HTML Reports**: `playwright-report/` - Comprehensive test reports
- **JSON Results**: `test-results/results.json` - Machine-readable results

## 🧪 Test Coverage

### **✅ Signup Flow Tests (ALL REQUIREMENTS MET)**
- ✅ **Gmail aliasing**: `testuser+alias123@gmail.com` from `.env`
- ✅ **Unique emails**: Timestamp + random number generation
- ✅ **Auto-login verification**: User automatically logged in after signup
- ✅ **Logout/Login flow**: User can logout and login back
- ✅ **Duplicate email validation**: Same alias rejection
- ✅ **Weak password validation**: 8 different scenarios tested
- ✅ **Visual screenshots**: Captured after each successful signup
- ✅ **Invalid email formats**: Including "abc.com" example
- ✅ **Empty form validation**: All required fields tested

### **✅ Login Flow Tests (ALL REQUIREMENTS MET)**
- ✅ **Page element visibility**: Email, password, submit, remember me, forgot password
- ✅ **Valid credentials**: Using accounts created in signup tests
- ✅ **Empty form submission**: Validation error testing
- ✅ **Invalid email format**: "abc.com" and other invalid formats
- ✅ **Wrong password**: Authentication failure handling
- ✅ **Non-existing user**: Account not found scenarios
- ✅ **Dashboard redirection**: Successful login verification
- ✅ **Remember me functionality**: Persistent login testing
- ✅ **Forgot password**: Link functionality verification

### **🌐 Cross-Browser & Device Testing**
- ✅ **Desktop**: Chromium, Firefox, WebKit
- ✅ **Mobile**: Chrome (Pixel 5), Safari (iPhone 12)
- ✅ **Responsive**: Different viewport sizes
- ✅ **Performance**: Mobile-optimized timeouts

## ⚙️ Configuration Details

### **Playwright Configuration** (`playwright.config.js`)
- **Base URL**: Configurable via environment
- **Timeouts**: 120s for tests, 15s for assertions, 60s navigation
- **Retries**: 2 in CI, 0 locally
- **Screenshots**: On failure + success scenarios
- **Videos**: Retained on failure
- **Parallel execution**: Configurable workers

### **Environment Configuration** (`.env`)
| Variable | Description | Example |
|----------|-------------|---------|
| `BASE_URL` | EventBookings identity URL | `https://identity.eventbookings.com` |
| `TEST_EMAIL` | Base Gmail for aliasing | `testuser@gmail.com` |
| `TEST_PASSWORD` | Strong test password | `SecurePass123!` |
| `HEADLESS` | Browser visibility | `true` or `false` |

## 📝 Writing New Tests

### **Page Object Pattern Example**
```javascript
// pages/NewPage.js
const { expect } = require('@playwright/test');

exports.NewPage = class NewPage {
  constructor(page) {
    this.page = page;
    this.elementSelector = '#new-element';
  }

  async navigateToPage() {
    await this.page.goto('/new-page');
  }

  async performAction() {
    await this.page.click(this.elementSelector);
  }

  async verifyResult() {
    await expect(this.page.locator(this.elementSelector)).toBeVisible();
  }
};
```

### **Test Structure Example**
```javascript
// tests/new-feature.spec.js
const { test } = require('@playwright/test');
const { NewPage } = require('../pages/NewPage');
const { EmailHelper } = require('../utils/helpers');

test.describe('@feature New Feature Tests', () => {
  test('should perform new action', async ({ page }) => {
    const newPage = new NewPage(page);
    const testEmail = EmailHelper.generateGmailAlias(process.env.TEST_EMAIL, 'newfeature');
    
    await newPage.navigateToPage();
    await newPage.performAction();
    await newPage.verifyResult();
  });
});
```

## ⚠️ Known Limitations & Troubleshooting

### **Common Issues**

#### **Gmail Aliasing Requirements**
- Must use a **real Gmail account** in `TEST_EMAIL`
- Gmail aliasing syntax: `username+alias@gmail.com`
- All aliases deliver to the same inbox
- Each alias creates a separate EventBookings account

#### **Timezone Modal Popup**
- Modal may appear after signup/login
- Handled automatically by `handleTimezoneModal()`
- May temporarily hide user dropdown element
- Tests include fallback verification methods

#### **Mobile Testing Considerations**
- Mobile tests have extended timeouts (120s)
- Uses `domcontentloaded` instead of `load` for faster execution
- Mobile Safari can be significantly slower than desktop

#### **Network-Dependent Issues**
- Tests may fail with slow internet connections
- Increase timeouts in `playwright.config.js` if needed
- Use `--headed` mode to observe actual behavior

### **Troubleshooting Commands**
```bash
# Debug single test
npx playwright test complete-signup.spec.js --debug

# Run with full logging
npx playwright test --reporter=line

# Generate trace files
npx playwright test --trace=on

# Check configuration
npx playwright test --list
```

### **Environment Troubleshooting**
- **Browser not found**: Run `npx playwright install`
- **Environment variables not loading**: Check `.env` file format and location
- **Permission errors**: Ensure proper file permissions on `.env`
- **Timeout errors**: Increase timeout values in configuration

## 🤝 Contributing

### **Adding New Test Scenarios**
1. Create page objects in `pages/` directory following existing patterns
2. Add test data to `utils/helpers.js`
3. Write test specifications in `tests/` directory with appropriate tags
4. Use Gmail aliasing for all email generation
5. Include visual verification with screenshots
6. Update this README with new test coverage

### **Code Standards**
- **Follow Page Object Model** patterns consistently
- **Use descriptive test names** and comprehensive comments
- **Include proper assertions** and error handling
- **Add screenshots** for visual verification when appropriate
- **Use `.env` variables** for all configuration
- **Implement Gmail aliasing** for email generation

## 🚨 Security Notes

### **Environment Security**
- **Never commit `.env` file** to version control
- **Use strong passwords** that meet EventBookings requirements
- **Rotate test credentials** regularly
- **Use dedicated test Gmail account** (not personal email)

### **Test Data Management**
- All test data is **temporary and deleted** after tests
- **Gmail aliases are permanent** but only for testing
- No **sensitive production data** should be used
- Test accounts are **automatically created and isolated**

## 📄 License
This project is licensed under the MIT License.

## 👥 Authors
- **Test Suite Development Team**
- **Quality Assurance Engineering**

---

## 🎯 Quick Start Checklist

1. ✅ Install Node.js (14+)
2. ✅ Clone repository  
3. ✅ Run `npm install`
4. ✅ Run `npx playwright install`
5. ✅ Create `.env` with your Gmail credentials
6. ✅ Test with `npm run test:quick --headed`
7. ✅ Run full suite with `npm run test -- complete-signup.spec.js --headed`
8. ✅ View reports with `npm run report`

**Happy Testing! 🎭**

---

*For additional support or questions, please refer to the [Playwright Documentation](https://playwright.dev) or review the generated test reports in the `playwright-report/` directory.*