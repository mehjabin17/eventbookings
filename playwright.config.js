// playwright.config.js
require('dotenv').config();
const { devices } = require('@playwright/test'); // Move this to the top

module.exports = {
  testDir: './tests',
  timeout: 120000, // Increased to 120 seconds for mobile tests
  expect: {
    timeout: 15000 // Increased expect timeout to 15 seconds
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/results.xml' }]
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://identity.eventbookings.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    headless: process.env.HEADLESS !== 'false',
    // Mobile-specific settings
    actionTimeout: 30000, // Longer action timeout for mobile
    navigationTimeout: 60000 // Longer navigation timeout for mobile
  },
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 }
      }
    },
    {
      name: 'firefox',
      use: { 
        ...devices['Desktop Firefox'],
        viewport: { width: 1280, height: 720 }
      }
    },
    {
      name: 'webkit',
      use: { 
        ...devices['Desktop Safari'],
        viewport: { width: 1280, height: 720 }
      }
    },
    {
      name: 'mobile-chrome',
      use: { 
        ...devices['Pixel 5']
      }
    },
    {
      name: 'mobile-safari',
      use: { 
        ...devices['iPhone 12'],
        // Mobile Safari specific settings
        actionTimeout: 45000,
        navigationTimeout: 90000
      }
    }
  ]
};