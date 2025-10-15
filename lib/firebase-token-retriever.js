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
    constructor(projectConfig = null) {
        if (projectConfig) {
            this.projectConfig = projectConfig;
            this.initializeFirebase();
        } else {
            throw new Error('No project configuration provided. Run "firebase-cli-plus auth:setup" first.');
        }
    }



    initializeFirebase() {
        try {
            // Check if Firebase is already initialized
            if (admin.apps.length > 0) {
                return;
            }

            if (!fs.existsSync(this.projectConfig.serviceAccountPath)) {
                throw new Error(`Service account key file not found at: ${this.projectConfig.serviceAccountPath}`);
            }

            const serviceAccount = require(this.projectConfig.serviceAccountPath);
            
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                databaseURL: this.projectConfig.databaseURL,
                projectId: this.projectConfig.projectId
            });

            console.log(`Firebase Admin SDK initialized for project: ${this.projectConfig.name}`);
        } catch (error) {
            console.error('Error initializing Firebase Admin SDK:', error.message);
            throw error;
        }
    }

    /**
     * Handle Firebase errors and provide user-friendly messages
     * @param {Error} error - The original error
     * @param {string} action - The action being performed
     * @returns {Error} - A new error with a user-friendly message
     */
    handleFirebaseError(error, action) {
        // Extract error code and message from Firebase error
        let errorCode = 'unknown';
        let message = error.message;

        // Handle Firebase Auth errors
        if (error.code) {
            errorCode = error.code;
        } else if (error.message) {
            // Try to extract error code from message
            const codeMatch = error.message.match(/code:\s*(\d+)/);
            if (codeMatch) {
                errorCode = codeMatch[1];
            }
        }

        // Provide user-friendly messages based on error codes
        switch (errorCode) {
            case '403':
            case 'PERMISSION_DENIED':
                return new Error(
                    `❌ Permission denied: Your service account doesn't have the required permissions.\n` +
                    `   Please ensure your service account has the following roles:\n` +
                    `   • Firebase Admin SDK Administrator Service Agent\n` +
                    `   • Service Usage Consumer\n` +
                    `   \n` +
                    `   You can grant these permissions in the Firebase Console:\n` +
                    `   1. Go to https://console.firebase.google.com\n` +
                    `   2. Select your project\n` +
                    `   3. Go to Project Settings → Service Accounts\n` +
                    `   4. Manage service account permissions in Google Cloud Console`
                );
                
            case 'auth/user-not-found':
                return new Error(`❌ User not found while ${action}`);
                
            case 'auth/invalid-email':
                return new Error(`❌ Invalid email address format`);
                
            case 'auth/invalid-uid':
                return new Error(`❌ Invalid user ID format`);
                
            case 'auth/email-already-exists':
                return new Error(`❌ Email address is already in use by another user`);
                
            case 'auth/uid-already-exists':
                return new Error(`❌ User ID is already in use by another user`);
                
            case 'auth/invalid-argument':
                return new Error(`❌ Invalid argument provided`);
                
            case 'auth/insufficient-permission':
                return new Error(
                    `❌ Insufficient permissions: The service account doesn't have enough privileges.\n` +
                    `   Please check your Firebase project permissions.`
                );
                
            default:
                // For unknown errors, check if it's a permission issue in the message
                if (message.includes('PERMISSION_DENIED') || message.includes('403') || message.includes('serviceusage.services.use')) {
                    return new Error(
                        `❌ Permission denied: Your service account needs additional permissions.\n` +
                        `   Required role: Service Usage Consumer\n` +
                        `   \n` +
                        `   To fix this:\n` +
                        `   1. Go to Google Cloud Console: https://console.cloud.google.com\n` +
                        `   2. Select your project\n` +
                        `   3. Go to IAM & Admin → IAM\n` +
                        `   4. Find your service account and add the "Service Usage Consumer" role\n` +
                        `   5. Wait a few minutes for permissions to propagate`
                    );
                }
                
                // Return a cleaned up version of the original error
                return new Error(`❌ Error ${action}: ${this.cleanErrorMessage(message)}`);
        }
    }

    /**
     * Clean up error messages by removing verbose JSON responses
     * @param {string} message - The original error message
     * @returns {string} - Cleaned message
     */
    cleanErrorMessage(message) {
        // Remove raw server response JSON
        const cleanMessage = message.replace(/Raw server response:.*$/s, '').trim();
        
        // Remove URLs that aren't helpful to end users
        return cleanMessage.replace(/https:\/\/console\.developers\.google\.com[^\s]*/g, 'Google Cloud Console')
                          .replace(/\s+/g, ' ')
                          .trim();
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
            throw this.handleFirebaseError(error, 'generating custom token');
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
            throw this.handleFirebaseError(error, 'getting user info');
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
            throw this.handleFirebaseError(error, 'verifying ID token');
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
            throw this.handleFirebaseError(error, 'finding user by email');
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
            if (!this.projectConfig.apiKey) {
                throw new Error('Firebase API Key is required for ID token generation. Add it using "firebase-cli-plus project:update" command.');
            }

            // First generate a custom token (suppress output)
            const originalLog = console.log;
            console.log = () => {};
            const customToken = await this.generateCustomToken(uid);
            console.log = originalLog;
            
            // Use Firebase REST API to exchange custom token for ID token
            const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${this.projectConfig.apiKey}`, {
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
            throw this.handleFirebaseError(error, 'generating ID token');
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
            throw this.handleFirebaseError(error, 'listing users');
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