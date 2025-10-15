const admin = require('firebase-admin');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Polyfill for fetch in older Node.js versions
if (!global.fetch) {
    global.fetch = require('node-fetch');
}

class FirebaseTokenRetriever {
    constructor() {
        this.initializeFirebase();
    }

    initializeFirebase() {
        try {
            // Initialize Firebase Admin SDK
            const serviceAccount = require('./serviceAccountKey.json');
            
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                databaseURL: process.env.FIREBASE_DATABASE_URL
            });

            console.log('Firebase Admin SDK initialized successfully');
        } catch (error) {
            console.error('Error initializing Firebase Admin SDK:', error.message);
            process.exit(1);
        }
    }

    /**
     * Generate a custom token for a specific user ID
     * @param {string} uid - User ID for which to generate the token
     * @param {Object} additionalClaims - Optional additional claims to include in the token
     * @returns {Promise<string>} - Custom token
     */
    async generateCustomToken(uid, additionalClaims = {}) {
        try {
            if (!uid) {
                throw new Error('User ID is required');
            }

            const customToken = await admin.auth().createCustomToken(uid, additionalClaims);
            console.log(`Custom token generated for user: ${uid}`);
            return customToken;
        } catch (error) {
            console.error('Error generating custom token:', error.message);
            throw error;
        }
    }

    /**
     * Get user information by UID
     * @param {string} uid - User ID
     * @returns {Promise<Object>} - User record
     */
    async getUserInfo(uid) {
        try {
            const userRecord = await admin.auth().getUser(uid);
            console.log('User info retrieved:', {
                uid: userRecord.uid,
                email: userRecord.email,
                emailVerified: userRecord.emailVerified,
                displayName: userRecord.displayName,
                disabled: userRecord.disabled,
                creationTime: userRecord.metadata.creationTime,
                lastSignInTime: userRecord.metadata.lastSignInTime
            });
            return userRecord;
        } catch (error) {
            console.error('Error getting user info:', error.message);
            throw error;
        }
    }

    /**
     * Verify an ID token
     * @param {string} idToken - ID token to verify
     * @returns {Promise<Object>} - Decoded token
     */
    async verifyIdToken(idToken) {
        try {
            const decodedToken = await admin.auth().verifyIdToken(idToken);
            console.log('Token verified for user:', decodedToken.uid);
            return decodedToken;
        } catch (error) {
            console.error('Error verifying ID token:', error.message);
            throw error;
        }
    }

    /**
     * Get user information by email
     * @param {string} email - User email
     * @returns {Promise<Object>} - User record
     */
    async getUserByEmail(email) {
        try {
            const userRecord = await admin.auth().getUserByEmail(email);
            console.log('User found:', {
                uid: userRecord.uid,
                email: userRecord.email,
                emailVerified: userRecord.emailVerified,
                displayName: userRecord.displayName,
                disabled: userRecord.disabled,
                creationTime: userRecord.metadata.creationTime,
                lastSignInTime: userRecord.metadata.lastSignInTime
            });
            return userRecord;
        } catch (error) {
            console.error('Error getting user by email:', error.message);
            throw error;
        }
    }

    /**
     * Create a new user
     * @param {Object} userData - User data
     * @returns {Promise<Object>} - User record
     */
    async createUser(userData) {
        try {
            const userRecord = await admin.auth().createUser(userData);
            console.log('User created successfully:', userRecord.uid);
            return userRecord;
        } catch (error) {
            console.error('Error creating user:', error.message);
            throw error;
        }
    }



    /**
     * Generate an ID token for API requests (simulates client-side auth)
     * Note: This uses Firebase REST API to simulate client authentication
     * @param {string} uid - User ID
     * @returns {Promise<string>} - ID token for API requests
     */
    async generateIdToken(uid) {
        try {
            // First generate a custom token (suppress output)
            const originalLog = console.log;
            console.log = () => {};
            const customToken = await this.generateCustomToken(uid);
            console.log = originalLog;
            
            // Use Firebase REST API to exchange custom token for ID token
            const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${process.env.FIREBASE_API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token: customToken,
                    returnSecureToken: true
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Firebase REST API error: ${errorData.error?.message || 'Unknown error'}`);
            }

            const data = await response.json();
            return data.idToken;
        } catch (error) {
            console.error('Error generating ID token:', error.message);
            throw error;
        }
    }
}

// CLI usage
async function main() {
    const tokenRetriever = new FirebaseTokenRetriever();
    
    // Get command line arguments
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log(`
Usage:
  node index.js <command> [options]

Commands:
  token <uid>                    Generate custom token for user
  idtoken <uid>                  Generate ID token for API requests
  user <uid>                     Get user information by UID
  email <email>                  Find user by email address
  verify <idToken>               Verify an ID token
  create <email> [password]      Create a new user

Examples:
  node index.js token user123
  node index.js idtoken user123
  node index.js user user123
  node index.js email test@example.com
  node index.js verify eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
  node index.js create test@example.com mypassword
        `);
        return;
    }

    const command = args[0];
    
    try {
        switch (command) {
            case 'token':
                if (!args[1]) {
                    console.error('Error: User ID is required');
                    return;
                }
                const token = await tokenRetriever.generateCustomToken(args[1]);
                console.log('\n=== CUSTOM TOKEN ===');
                console.log(token);
                console.log('\nUse this token to authenticate with Firebase Auth in your client app.');
                break;

            case 'idtoken':
                if (!args[1]) {
                    console.error('Error: User ID is required');
                    return;
                }
                const idToken = await tokenRetriever.generateIdToken(args[1]);
                console.log('\n=== ID TOKEN (for API requests) ===');
                // Clean the token to remove any hidden characters
                const cleanToken = idToken.trim().replace(/\s+/g, '');
                console.log(cleanToken);
                break;

            case 'user':
                if (!args[1]) {
                    console.error('Error: User ID is required');
                    return;
                }
                await tokenRetriever.getUserInfo(args[1]);
                break;

            case 'email':
                if (!args[1]) {
                    console.error('Error: Email address is required');
                    return;
                }
                await tokenRetriever.getUserByEmail(args[1]);
                break;

            case 'verify':
                if (!args[1]) {
                    console.error('Error: ID token is required');
                    return;
                }
                const decoded = await tokenRetriever.verifyIdToken(args[1]);
                console.log('Decoded token:', decoded);
                break;

            case 'create':
                if (!args[1]) {
                    console.error('Error: Email is required');
                    return;
                }
                const userData = {
                    email: args[1],
                    emailVerified: false,
                    password: args[2] || 'defaultPassword123',
                    disabled: false
                };
                const newUser = await tokenRetriever.createUser(userData);
                console.log('New user created with UID:', newUser.uid);
                break;

            default:
                console.error('Error: Unknown command:', command);
                break;
        }
    } catch (error) {
        console.error('Command failed:', error.message);
    }
}

// Export for use as module
module.exports = FirebaseTokenRetriever;

// Run CLI if called directly
if (require.main === module) {
    main();
}