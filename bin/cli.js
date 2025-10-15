#!/usr/bin/env node

const FirebaseTokenRetriever = require('../lib/firebase-token-retriever');
const path = require('path');

// ANSI color codes for better CLI output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m'
};

function printBanner() {
    console.log(`${colors.cyan}${colors.bright}`);
    console.log('╔═══════════════════════════════════════╗');
    console.log('║          Firebase CLI Plus            ║');
    console.log('║    Advanced Firebase Auth Management  ║');
    console.log('╚═══════════════════════════════════════╝');
    console.log(`${colors.reset}\n`);
}

function printHelp() {
    printBanner();
    console.log(`${colors.bright}Usage:${colors.reset}`);
    console.log('  firebase-cli-plus <command> [options]');
    console.log('  firebase-plus <command> [options]');
    console.log('  firebase-p <command> [options]');
    console.log('');
    console.log(`${colors.bright}Commands:${colors.reset}`);
    console.log(`  ${colors.green}token <uid>${colors.reset}                    Generate custom token for user`);
    console.log(`  ${colors.green}idtoken <uid>${colors.reset}                  Generate ID token for API requests`);
    console.log(`  ${colors.green}user <uid>${colors.reset}                     Get user information by UID`);
    console.log(`  ${colors.green}email <email>${colors.reset}                  Find user by email address`);
    console.log(`  ${colors.green}verify <idToken>${colors.reset}               Verify an ID token`);
    console.log(`  ${colors.green}create <email> [password]${colors.reset}      Create a new user`);
    console.log(`  ${colors.green}list [max]${colors.reset}                     List users (max: 1-1000, default: 10)`);
    console.log(`  ${colors.green}delete <uid>${colors.reset}                   Delete a user by UID`);
    console.log('');
    console.log(`${colors.bright}Examples:${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-cli-plus token user123${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-cli-plus idtoken user123${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-cli-plus user user123${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-cli-plus email test@example.com${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-cli-plus create test@example.com mypassword${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-cli-plus list 20${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-plus token user123${colors.reset}             ${colors.cyan}# Medium alias${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-p token user123${colors.reset}                ${colors.cyan}# Short alias${colors.reset}`);
    console.log('');
    console.log(`${colors.bright}Setup:${colors.reset}`);
    console.log('  1. Place your Firebase service account key as:');
    console.log(`     ${colors.cyan}serviceAccountKey.json${colors.reset} in your project directory`);
    console.log('');
    console.log('  2. Set environment variables in .env file:');
    console.log(`     ${colors.cyan}FIREBASE_DATABASE_URL=${colors.reset}https://your-project-default-rtdb.firebaseio.com/`);
    console.log(`     ${colors.cyan}FIREBASE_API_KEY=${colors.reset}your-firebase-api-key (for ID token generation)`);
    console.log('');
    console.log(`${colors.bright}Options:${colors.reset}`);
    console.log(`  ${colors.green}-h, --help${colors.reset}                     Show this help message`);
    console.log(`  ${colors.green}-v, --version${colors.reset}                  Show version information`);
}

function printVersion() {
    const pkg = require('../package.json');
    console.log(`${colors.cyan}Firebase CLI Plus v${pkg.version}${colors.reset}`);
}

function handleError(error, context = '') {
    console.error(`${colors.red}${colors.bright}Error${context ? ` (${context})` : ''}:${colors.reset} ${error.message}`);
    
    // Provide helpful error messages for common issues
    if (error.message.includes('Service account key')) {
        console.log(`\n${colors.yellow}💡 Tip:${colors.reset} Make sure you have a Firebase service account key file.`);
        console.log('   Download it from Firebase Console → Project Settings → Service Accounts');
        console.log('   Save it as "serviceAccountKey.json" in your project directory.');
    }
    
    if (error.message.includes('FIREBASE_DATABASE_URL')) {
        console.log(`\n${colors.yellow}💡 Tip:${colors.reset} Set your Firebase Database URL in a .env file:`);
        console.log('   FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com/');
    }
    
    if (error.message.includes('FIREBASE_API_KEY')) {
        console.log(`\n${colors.yellow}💡 Tip:${colors.reset} Set your Firebase API key for ID token generation:`);
        console.log('   FIREBASE_API_KEY=your-firebase-web-api-key');
        console.log('   Find it in Firebase Console → Project Settings → General');
    }
    
    process.exit(1);
}

async function main() {
    const args = process.argv.slice(2);
    
    // Handle help and version flags
    if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
        printHelp();
        return;
    }
    
    if (args.includes('-v') || args.includes('--version')) {
        printVersion();
        return;
    }
    
    const command = args[0];
    
    try {
        const tokenRetriever = new FirebaseTokenRetriever();
        
        switch (command) {
            case 'token':
                if (!args[1]) {
                    console.error(`${colors.red}Error: User ID is required${colors.reset}`);
                    console.log(`Usage: firebase-cli-plus token <uid>`);
                    return;
                }
                console.log(`${colors.blue}Generating custom token for user: ${args[1]}${colors.reset}`);
                const token = await tokenRetriever.generateCustomToken(args[1]);
                console.log(`\n${colors.bright}=== CUSTOM TOKEN ===${colors.reset}`);
                console.log(token);
                console.log(`\n${colors.green}✓ Use this token to authenticate with Firebase Auth in your client app.${colors.reset}`);
                break;

            case 'idtoken':
                if (!args[1]) {
                    console.error(`${colors.red}Error: User ID is required${colors.reset}`);
                    console.log(`Usage: firebase-cli-plus idtoken <uid>`);
                    return;
                }
                console.log(`${colors.blue}Generating ID token for user: ${args[1]}${colors.reset}`);
                const idToken = await tokenRetriever.generateIdToken(args[1]);
                console.log(`\n${colors.bright}=== ID TOKEN (for API requests) ===${colors.reset}`);
                const cleanToken = idToken.trim().replace(/\s+/g, '');
                console.log(cleanToken);
                console.log(`\n${colors.green}✓ Use this token in Authorization: Bearer <token> headers.${colors.reset}`);
                break;

            case 'user':
                if (!args[1]) {
                    console.error(`${colors.red}Error: User ID is required${colors.reset}`);
                    console.log(`Usage: firebase-cli-plus user <uid>`);
                    return;
                }
                console.log(`${colors.blue}Fetching user information for: ${args[1]}${colors.reset}`);
                await tokenRetriever.getUserInfo(args[1]);
                break;

            case 'email':
                if (!args[1]) {
                    console.error(`${colors.red}Error: Email address is required${colors.reset}`);
                    console.log(`Usage: firebase-cli-plus email <email>`);
                    return;
                }
                console.log(`${colors.blue}Finding user by email: ${args[1]}${colors.reset}`);
                await tokenRetriever.getUserByEmail(args[1]);
                break;

            case 'verify':
                if (!args[1]) {
                    console.error(`${colors.red}Error: ID token is required${colors.reset}`);
                    console.log(`Usage: firebase-cli-plus verify <idToken>`);
                    return;
                }
                console.log(`${colors.blue}Verifying ID token...${colors.reset}`);
                const decoded = await tokenRetriever.verifyIdToken(args[1]);
                console.log(`\n${colors.bright}=== DECODED TOKEN ===${colors.reset}`);
                console.log(JSON.stringify(decoded, null, 2));
                break;

            case 'create':
                if (!args[1]) {
                    console.error(`${colors.red}Error: Email is required${colors.reset}`);
                    console.log(`Usage: firebase-cli-plus create <email> [password]`);
                    return;
                }
                console.log(`${colors.blue}Creating new user with email: ${args[1]}${colors.reset}`);
                const userData = {
                    email: args[1],
                    emailVerified: false,
                    password: args[2] || 'defaultPassword123',
                    disabled: false
                };
                const newUser = await tokenRetriever.createUser(userData);
                console.log(`${colors.green}✓ New user created with UID: ${newUser.uid}${colors.reset}`);
                break;

            case 'list':
                const maxResults = args[1] ? parseInt(args[1]) : 10;
                if (isNaN(maxResults) || maxResults < 1 || maxResults > 1000) {
                    console.error(`${colors.red}Error: Max results must be a number between 1 and 1000${colors.reset}`);
                    return;
                }
                console.log(`${colors.blue}Listing up to ${maxResults} users...${colors.reset}`);
                await tokenRetriever.listUsers(maxResults);
                break;

            case 'delete':
                if (!args[1]) {
                    console.error(`${colors.red}Error: User ID is required${colors.reset}`);
                    console.log(`Usage: firebase-cli-plus delete <uid>`);
                    return;
                }
                console.log(`${colors.yellow}⚠️  Deleting user: ${args[1]}${colors.reset}`);
                await tokenRetriever.deleteUser(args[1]);
                console.log(`${colors.green}✓ User deleted successfully${colors.reset}`);
                break;

            default:
                console.error(`${colors.red}Error: Unknown command '${command}'${colors.reset}`);
                console.log(`\nRun '${colors.cyan}firebase-cli-plus --help${colors.reset}' to see available commands.`);
                process.exit(1);
        }
    } catch (error) {
        handleError(error, command);
    }
}

// Handle uncaught exceptions gracefully
process.on('uncaughtException', (error) => {
    handleError(error, 'Uncaught Exception');
});

process.on('unhandledRejection', (reason, promise) => {
    handleError(new Error(reason), 'Unhandled Promise Rejection');
});

if (require.main === module) {
    main();
}

module.exports = main;