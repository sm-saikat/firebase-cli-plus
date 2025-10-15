const admin = require('firebase-admin');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Load environment variables
dotenv.config();

// Polyfill for fetch in older Node.js versions
if (!global.fetch) {
    global.fetch = require('node-fetch');
}

class FirebaseTokenRetriever {
    constructor(serviceAccountPath = null, databaseUrl = null) {
        this.serviceAccountPath = serviceAccountPath || this.findServiceAccountKey();
        this.databaseUrl = databaseUrl || process.env.FIREBASE_DATABASE_URL;
        this.initializeFirebase();
    }

    findServiceAccountKey() {
        // Look for service account key in common locations
        const possiblePaths = [
            path.join(process.cwd(), 'serviceAccountKey.json'),
            path.join(process.cwd(), 'service-account-key.json'),
            path.join(process.cwd(), 'firebase-service-account.json'),
            path.join(require.main.path, 'serviceAccountKey.json'),
            path.join(__dirname, '..', 'serviceAccountKey.json')
        ];

        for (const filePath of possiblePaths) {
            if (fs.existsSync(filePath)) {
                return filePath;
            }
        }

        throw new Error(
            'Service account key not found. Please place your Firebase service account key in one of these locations:\n' +
            '- serviceAccountKey.json (current directory)\n' +
            '- service-account-key.json (current directory)\n' +
            '- firebase-service-account.json (current directory)\n\n' +
            'Or set the path using the FIREBASE_SERVICE_ACCOUNT_PATH environment variable.'
        );
    }

    initializeFirebase() {
        try {
            // Check if Firebase is already initialized
            if (admin.apps.length > 0) {
                return;
            }

            // Check for service account path from environment variable
            const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || this.serviceAccountPath;
            
            if (!fs.existsSync(serviceAccountPath)) {
                throw new Error(`Service account key file not found at: ${serviceAccountPath}`);
            }

            const serviceAccount = require(serviceAccountPath);
            
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                databaseURL: this.databaseUrl
            });

            console.log('Firebase Admin SDK initialized successfully');
        } catch (error) {
            console.error('Error initializing Firebase Admin SDK:', error.message);
            throw error;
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
            if (!process.env.FIREBASE_API_KEY) {
                throw new Error('FIREBASE_API_KEY environment variable is required for ID token generation');
            }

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

    /**
     * List all users (paginated)
     * @param {number} maxResults - Maximum number of users to return
     * @param {string} pageToken - Page token for pagination
     * @returns {Promise<Object>} - List of users and next page token
     */
    async listUsers(maxResults = 10, pageToken = undefined) {
        try {
            const listUsersResult = await admin.auth().listUsers(maxResults, pageToken);
            
            console.log(`Found ${listUsersResult.users.length} users:`);
            listUsersResult.users.forEach((userRecord) => {
                console.log(`- ${userRecord.uid} (${userRecord.email || 'No email'})`);
            });

            return {
                users: listUsersResult.users,
                nextPageToken: listUsersResult.pageToken
            };
        } catch (error) {
            console.error('Error listing users:', error.message);
            throw error;
        }
    }

    /**
     * Delete a user by UID
     * @param {string} uid - User ID to delete
     * @returns {Promise<void>}
     */
    async deleteUser(uid) {
        try {
            if (!uid) {
                throw new Error('User ID is required');
            }

            await admin.auth().deleteUser(uid);
            console.log(`User ${uid} deleted successfully`);
        } catch (error) {
            console.error('Error deleting user:', error.message);
            throw error;
        }
    }
}

module.exports = FirebaseTokenRetriever;