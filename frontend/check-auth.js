// This is a browser console script
// Open browser console and run this to check if token exists

console.log('Checking authentication token...');
const token = localStorage.getItem('token');
const user = localStorage.getItem('user');

if (token) {
    console.log('✅ Token exists:', token.substring(0, 20) + '...');
    console.log('✅ User:', user);
} else {
    console.log('❌ No token found - User is NOT logged in!');
    console.log('Please log in first before adding purchase records.');
}
