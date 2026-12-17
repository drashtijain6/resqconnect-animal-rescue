const axios = require('axios');

console.log('Testing Axios connection to backend health endpoint...');

axios.get('http://localhost:5000/health')
  .then(res => {
    console.log('\n✅ Axios Connection Successful!');
    console.log('Response Status:', res.status);
    console.log('Response Data:\n', JSON.stringify(res.data, null, 2));
    process.exit(0);
  })
  .catch(err => {
    console.log('\n❌ Axios Connection Failed!');
    console.log('Error Message:', err.message);
    if (err.response) {
      console.log('Response Status:', err.response.status);
      console.log('Response Data:', err.response.data);
    }
    process.exit(1);
  });
