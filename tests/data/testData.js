// tests/data/testData.js
exports.loginTestData = [
  {
    description: 'valid credentials',
    email: 'valid@example.com',
    password: 'ValidPass123!',
    shouldPass: true
  },
  {
    description: 'invalid email format',
    email: 'invalid-email',
    password: 'ValidPass123!',
    shouldPass: false,
    expectedError: 'email'
  },
  {
    description: 'wrong password',
    email: 'test@example.com',
    password: 'WrongPassword',
    shouldPass: false,
    expectedError: 'password'
  },
  {
    description: 'non-existing user',
    email: 'nonexistent@example.com',
    password: 'ValidPass123!',
    shouldPass: false,
    expectedError: 'user'
  }
];

exports.signupTestData = [
  {
    firstName: 'Test',
    lastName: 'User',
    password: 'StrongPass123!'
  },
  {
    firstName: 'Another',
    lastName: 'Tester',
    password: 'AnotherPass456!'
  }
];