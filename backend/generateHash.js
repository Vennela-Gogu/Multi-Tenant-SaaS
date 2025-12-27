const bcrypt = require('bcrypt');

const password = 'Demo@123'; // Partnr test password

bcrypt.hash(password, 10).then(hash => {
  console.log('Bcrypt hash:', hash);
});