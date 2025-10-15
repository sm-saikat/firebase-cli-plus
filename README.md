# Firebase CLI Plus

A powerful command-line interface for Firebase authentication token management and user operations. This tool provides an easy way to generate tokens, manage users, and perform Firebase authentication operations directly from your terminal.

## 🚀 Installation

Install globally via npm to use as a CLI tool:

```bash
npm install -g firebase-cli-plus
```

## ⚡ Quick Start

After installation, you can use any of these commands:
- `firebase-cli-plus` (full name)
- `firebase-plus` (medium alias)
- `firebase-p` (short alias)

```bash
# Generate an ID token for API requests
firebase-cli-plus idtoken user123

# Generate a custom token for client authentication
firebase-cli-plus token user123

# Get user information
firebase-cli-plus user user123

# Create a new user
firebase-cli-plus create test@example.com mypassword123
```

## 🔧 Setup

### 1. Firebase Service Account Key

Download your Firebase service account key:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Project Settings → Service Accounts
4. Click "Generate new private key"
5. Save the file as `serviceAccountKey.json` in your project directory

### 2. Environment Variables

Create a `.env` file in your project directory:

```env
FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com/
FIREBASE_API_KEY=your-firebase-web-api-key
```

You can find your Firebase API key in:
Firebase Console → Project Settings → General → Web API Key

## � Commands

### Token Generation

```bash
# Generate custom token (for Firebase Auth sign-in)
firebase-cli-plus token <user-id>

# Generate ID token (for API requests)
firebase-cli-plus idtoken <user-id>
```

### User Management

```bash
# Get user information by UID
firebase-cli-plus user <user-id>

# Find user by email
firebase-cli-plus email <email-address>

# Create a new user
firebase-cli-plus create <email> [password]

# List users (max 1-1000, default 10)
firebase-cli-plus list [max-results]

# Delete a user
firebase-cli-plus delete <user-id>
```

### Token Verification

```bash
# Verify an ID token
firebase-cli-plus verify <id-token>
```

### Help & Info

```bash
# Show help
firebase-cli-plus --help

# Show version
firebase-cli-plus --version
```

## 💻 Usage Examples

### API Testing

Generate an ID token and use it for API requests:

```bash
# Generate token
firebase-cli-plus idtoken user123

# Use in API request
curl -X GET "https://your-api.com/protected" \
  -H "Authorization: Bearer eyJhbGciOiJSUzI1NiI..." \
  -H "Content-Type: application/json"
```

### Client Authentication

Generate a custom token for client-side authentication:

```bash
firebase-cli-plus token user123
```

Use in your web/mobile app:

```javascript
import { signInWithCustomToken } from 'firebase/auth';

const customToken = "eyJhbGciOiJSUzI1NiI..."; // From CLI
const userCredential = await signInWithCustomToken(auth, customToken);
const user = userCredential.user;
```

### User Management

```bash
# Create a test user
firebase-cli-plus create test@example.com testpassword123

# Find the user
firebase-cli-plus email test@example.com

# Generate token for the user
firebase-cli-plus idtoken <returned-uid>

# Clean up
firebase-cli-plus delete <user-uid>
```

## 📦 Programmatic Usage

You can also use this package in your Node.js applications:

```javascript
const FirebaseTokenRetriever = require('firebase-cli-plus');

async function example() {
    const tokenRetriever = new FirebaseTokenRetriever();
    
    // Generate tokens
    const idToken = await tokenRetriever.generateIdToken('user123');
    const customToken = await tokenRetriever.generateCustomToken('user123');
    
    // User operations
    const userInfo = await tokenRetriever.getUserInfo('user123');
    const userByEmail = await tokenRetriever.getUserByEmail('test@example.com');
    
    // Create user
    const newUser = await tokenRetriever.createUser({
        email: 'new@example.com',
        password: 'password123',
        emailVerified: false,
        disabled: false
    });
}
```

## 🔐 Security Notes

⚠️ **Important Security Considerations:**

- **Never commit service account keys** to version control
- **Store credentials securely** - use environment variables or secure secret management
- **Limit service account permissions** to only what's needed
- **Tokens expire after 1 hour** - implement proper refresh logic in production
- **Use HTTPS only** when transmitting tokens
- **Validate tokens server-side** in your API endpoints

## 🛠️ Server-side Token Verification

Example middleware for Express.js:

```javascript
const admin = require('firebase-admin');

async function verifyFirebaseToken(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Missing or invalid Authorization header' });
        }
        
        const idToken = authHeader.split(' ')[1];
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        
        req.user = {
            uid: decodedToken.uid,
            email: decodedToken.email,
            emailVerified: decodedToken.email_verified
        };
        
        next();
    } catch (error) {
        console.error('Token verification failed:', error);
        res.status(401).json({ error: 'Invalid or expired token' });
    }
}

// Use the middleware
app.get('/protected', verifyFirebaseToken, (req, res) => {
    res.json({ message: 'Success!', user: req.user });
});
```

## 🎯 Token Types

| Token Type | Purpose | Generated By | Used For | Lifetime |
|------------|---------|--------------|----------|----------|
| **Custom Token** | Client sign-in | Admin SDK | Firebase Auth `signInWithCustomToken()` | 1 hour |
| **ID Token** | API authentication | Firebase Auth | API requests with `Authorization: Bearer` | 1 hour (auto-refresh) |

## 🔧 Troubleshooting

### Common Issues

**"Service account key not found"**
```bash
# Make sure the file exists in your current directory
ls serviceAccountKey.json

# Or set the path explicitly
export FIREBASE_SERVICE_ACCOUNT_PATH=/path/to/serviceAccountKey.json
```

**"FIREBASE_DATABASE_URL is required"**
```bash
# Add to your .env file
echo "FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com/" >> .env
```

**"FIREBASE_API_KEY is required"**
```bash
# Add to your .env file (needed for ID token generation)
echo "FIREBASE_API_KEY=your-web-api-key" >> .env
```

**"User not found"**
- Verify the user exists in Firebase Authentication console
- Check that the UID or email is correct

**Permission errors**
- Ensure your service account has the necessary Firebase Auth permissions
- Check that the service account key is valid and not expired

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

If you encounter any issues or have questions, please [open an issue](https://github.com/sm-saikat/firebase-cli-plus/issues) on GitHub.

---

**Made with ❤️ for the Firebase community**