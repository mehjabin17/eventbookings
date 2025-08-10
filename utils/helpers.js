// utils/helpers.js
exports.EmailHelper = class EmailHelper {
  static generateUniqueEmail(baseEmail = process.env.TEST_EMAIL || 'testuser@gmail.com') {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    const [username, domain] = baseEmail.split('@');
    return `${username}+test${timestamp}${random}@${domain}`;
  }

  static generateGmailAlias(baseEmail = process.env.TEST_EMAIL || 'testuser@gmail.com', suffix = '') {
    const timestamp = Date.now();
    const [username, domain] = baseEmail.split('@');
    const aliasSuffix = suffix || `test${timestamp}`;
    return `${username}+${aliasSuffix}@${domain}`;
  }

  static generateWeakPasswords() {
    return [
      { password: '123', issues: ['too short', 'missing uppercase', 'missing special char', 'missing letter'] },
      { password: 'password', issues: ['missing uppercase', 'missing number', 'missing special char'] },
      { password: 'Password', issues: ['missing number', 'missing special char'] },
      { password: 'Password123', issues: ['missing special char'] },
      { password: 'password123!', issues: ['missing uppercase'] },
      { password: 'PASSWORD123!', issues: ['missing lowercase'] },
      { password: 'Password!', issues: ['missing number'] },
      { password: 'Pass12!', issues: ['too short'] }
    ];
  }

  static generateStrongPasswords() {
    return [
      'TestPass123!',
      'Admin@1234',
      'MySecure#99',
      'ValidPass1',
      'Strong2024@'
    ];
  }

  static generateInvalidEmails() {
    return [
      'invalid-email',
      'test@',
      '@domain.com',
      'test..test@domain.com',
      'test@domain',
      'test@.com',
      '.test@domain.com',
      'test@domain.',
      ''
    ];
  }

  static generateInvalidNames() {
    return [
      'Test123',        // Contains numbers
      'User@name',      // Contains special characters
      'Name',          // Contains special characters
      'Test_User',      // Contains underscore
      '123Name',        // Starts with number
      '',               // Empty
      'A',              // Too short (depending on validation)
      'Name#456'        // Mixed invalid characters
    ];
  }
};

exports.TestData = {
  validUser: {
    firstName: 'John',
    lastName: 'Doe',
    password: 'TestPass123!'
  },
  
  passwordRequirements: {
    minLength: 8,
    requiresUppercase: true,
    requiresLowercase: true,
    requiresNumber: true,
    requiresSpecialChar: true
  },
  
  weakPasswords: [
    '123',
    'password',
    'Password',
    'Password123',
    'password123!',
    'PASSWORD123!',
    'Password!',
    'Pass12!'
  ],
  
  strongPasswords: [
    'TestPass123!',
    'Admin@1234',
    'MySecure#99',
    'ValidPass1'
  ],
  
  invalidEmails: [
    'invalid-email',
    'test@',
    '@domain.com',
    'test@domain'
  ],

  invalidNames: [
    'Test123',
    'User@name',
    'Name',
    ''
  ],

  validNames: [
    'John',
    'Mary',
    'Jean-Pierre',
    "O'Connor",
    'Smith Jr',
    'Van Der Berg'
  ]
};