#!/usr/bin/env node

const FirebaseTokenRetriever = require('../lib/firebase-token-retriever');
const ConfigManager = require('../lib/config-manager');
const inquirer = require('inquirer');
const path = require('path');
const fs = require('fs-extra');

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

const config = new ConfigManager();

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
    console.log(`${colors.cyan}  Authentication:${colors.reset}`);
    console.log(`  ${colors.green}auth:setup${colors.reset}                     Interactive setup wizard (first time)`);
    console.log(`  ${colors.green}auth:status${colors.reset}                    Show authentication status`);
    console.log(`  ${colors.green}auth:logout${colors.reset}                    Clear all credentials`);
    console.log('');
    console.log(`${colors.cyan}  Project Management:${colors.reset}`);
    console.log(`  ${colors.green}project:add${colors.reset}                    Add new project (interactive)`);
    console.log(`  ${colors.green}project:list${colors.reset}                   List all projects`);
    console.log(`  ${colors.green}project:use <name>${colors.reset}              Switch to project`);
    console.log(`  ${colors.green}project:current${colors.reset}                Show current project`);
    console.log(`  ${colors.green}project:remove <name>${colors.reset}           Remove project`);
    console.log('');
    console.log(`${colors.cyan}  Token Management:${colors.reset}`);
    console.log(`  ${colors.green}token:custom <uid>${colors.reset}             Generate custom token for Firebase Auth sign-in`);
    console.log(`  ${colors.green}token:id <uid>${colors.reset}                 Generate ID token for API requests`);
    console.log(`  ${colors.green}verify <token>${colors.reset}                 Verify an ID token`);
    console.log('');
    console.log(`${colors.cyan}  User Management:${colors.reset}`);
    console.log(`  ${colors.green}user:find <uid|email>${colors.reset}          Get user information by UID or email (auto-detect)`);
    console.log(`  ${colors.green}user:create <email> [password]${colors.reset} Create a new user`);
    console.log(`  ${colors.green}user:list [max]${colors.reset}                List users (max: 1-1000, default: 10)`);
    console.log(`  ${colors.green}user:delete <uid>${colors.reset}              Delete a user by UID`);
    console.log('');
    console.log(`${colors.bright}Examples:${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-p auth:setup${colors.reset}                              ${colors.cyan}# First time setup${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-p project:add${colors.reset}                             ${colors.cyan}# Add another project${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-p project:use production${colors.reset}                  ${colors.cyan}# Switch project${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-p token:custom user123${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-p user:find test@example.com${colors.reset}`);
    console.log(`  ${colors.yellow}firebase-p user:list 20${colors.reset}`);
    console.log('');
    console.log(`${colors.bright}Getting Started:${colors.reset}`);
    console.log(`  1. Run ${colors.cyan}firebase-p auth:setup${colors.reset} to get started`);
    console.log(`  2. Use ${colors.cyan}firebase-p auth:status${colors.reset} to check your configuration`);
    console.log('');
    console.log(`${colors.bright}Options:${colors.reset}`);
    console.log(`  ${colors.green}-h, --help${colors.reset}                     Show this help message`);
    console.log(`  ${colors.green}-v, --version${colors.reset}                  Show version information`);
}

function printVersion() {
    const pkg = require('../package.json');
    console.log(`${colors.cyan}Firebase CLI Plus v${pkg.version}${colors.reset}`);
}

function isEmail(input) {
    // Simple email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(input);
}

async function authSetupWizard() {
    printBanner();
    console.log(`${colors.bright}🚀 Firebase CLI Plus Setup Wizard${colors.reset}\n`);
    
    if (config.hasAnyProjects()) {
        console.log(`${colors.yellow}⚠️  You already have projects configured.${colors.reset}`);
        const { continueSetup } = await inquirer.prompt([{
            type: 'confirm',
            name: 'continueSetup',
            message: 'Do you want to add another project?',
            default: false
        }]);
        
        if (!continueSetup) {
            console.log(`${colors.blue}Use 'firebase-p project:add' to add more projects later.${colors.reset}`);
            return;
        }
    }

    const answers = await inquirer.prompt([
        {
            type: 'input',
            name: 'projectName',
            message: 'Enter a name for this project (e.g., "production", "staging"):',
            validate: (input) => {
                if (!input.trim()) return 'Project name is required';
                if (config.projectExists(input.trim())) return 'Project name already exists';
                return true;
            },
            filter: (input) => input.trim()
        },
        {
            type: 'input',
            name: 'serviceAccountPath',
            message: 'Path to Firebase service account key JSON file:',
            validate: (input) => {
                if (!input.trim()) return 'Service account path is required';
                const fullPath = path.resolve(input.trim());
                if (!fs.existsSync(fullPath)) return 'File does not exist';
                try {
                    config.validateServiceAccount(fullPath);
                    return true;
                } catch (error) {
                    return error.message;
                }
            },
            filter: (input) => path.resolve(input.trim())
        },
        {
            type: 'input',
            name: 'apiKey',
            message: 'Firebase Web API Key (optional, for ID token generation):',
            filter: (input) => input.trim() || null
        },
        {
            type: 'input', 
            name: 'databaseURL',
            message: 'Firebase Realtime Database URL (optional, will auto-generate if empty):',
            filter: (input) => input.trim() || null
        }
    ]);

    try {
        console.log(`\n${colors.blue}📋 Validating service account...${colors.reset}`);
        const serviceAccount = config.validateServiceAccount(answers.serviceAccountPath);
        
        console.log(`${colors.green}✅ Detected Firebase project: ${serviceAccount.project_id}${colors.reset}`);
        
        // Auto-generate database URL if not provided
        const databaseURL = answers.databaseURL || config.generateDatabaseUrl(serviceAccount.project_id);
        
        console.log(`${colors.blue}📋 Configuration summary:${colors.reset}`);
        console.log(`   Project name: ${colors.cyan}${answers.projectName}${colors.reset}`);
        console.log(`   Firebase project ID: ${colors.cyan}${serviceAccount.project_id}${colors.reset}`);
        console.log(`   Database URL: ${colors.cyan}${databaseURL}${colors.reset}`);
        console.log(`   API Key: ${colors.cyan}${answers.apiKey ? 'Configured' : 'Not provided'}${colors.reset}`);
        
        const { confirm } = await inquirer.prompt([{
            type: 'confirm',
            name: 'confirm',
            message: 'Save this configuration?',
            default: true
        }]);
        
        if (!confirm) {
            console.log(`${colors.yellow}Setup cancelled.${colors.reset}`);
            return;
        }
        
        console.log(`\n${colors.blue}💾 Saving configuration...${colors.reset}`);
        
        // Copy service account to secure location
        const secureServiceAccountPath = config.copyServiceAccountKey(answers.serviceAccountPath, answers.projectName);
        
        // Create project configuration
        const projectConfig = {
            name: answers.projectName,
            projectId: serviceAccount.project_id,
            databaseURL: databaseURL,
            serviceAccountPath: secureServiceAccountPath,
            apiKey: answers.apiKey,
            createdAt: new Date().toISOString()
        };
        
        config.addProject(projectConfig);
        
        console.log(`${colors.green}✅ Setup completed successfully!${colors.reset}`);
        console.log(`${colors.green}✅ Project '${answers.projectName}' is now active.${colors.reset}\n`);
        
        console.log(`${colors.bright}🎯 Ready to use:${colors.reset}`);
        console.log(`  ${colors.cyan}firebase-p user:list${colors.reset}`);
        console.log(`  ${colors.cyan}firebase-p token:custom <uid>${colors.reset}`);
        console.log(`  ${colors.cyan}firebase-p user:find <uid|email>${colors.reset}\n`);
        
    } catch (error) {
        console.log(`${colors.red}❌ Setup failed: ${error.message}${colors.reset}`);
        process.exit(1);
    }
}

async function projectAddWizard() {
    console.log(`${colors.bright}🎯 Add New Firebase Project${colors.reset}\n`);
    
    const answers = await inquirer.prompt([
        {
            type: 'input',
            name: 'projectName',
            message: 'Enter a name for this project:',
            validate: (input) => {
                if (!input.trim()) return 'Project name is required';
                if (config.projectExists(input.trim())) return 'Project name already exists';
                return true;
            },
            filter: (input) => input.trim()
        },
        {
            type: 'input',
            name: 'serviceAccountPath',
            message: 'Path to Firebase service account key JSON file:',
            validate: (input) => {
                if (!input.trim()) return 'Service account path is required';
                const fullPath = path.resolve(input.trim());
                if (!fs.existsSync(fullPath)) return 'File does not exist';
                try {
                    config.validateServiceAccount(fullPath);
                    return true;
                } catch (error) {
                    return error.message;
                }
            },
            filter: (input) => path.resolve(input.trim())
        },
        {
            type: 'input',
            name: 'apiKey',
            message: 'Firebase Web API Key (optional):',
            filter: (input) => input.trim() || null
        },
        {
            type: 'input',
            name: 'databaseURL',
            message: 'Firebase Realtime Database URL (optional):',
            filter: (input) => input.trim() || null
        }
    ]);

    try {
        const serviceAccount = config.validateServiceAccount(answers.serviceAccountPath);
        const databaseURL = answers.databaseURL || config.generateDatabaseUrl(serviceAccount.project_id);
        
        console.log(`\n${colors.green}✅ Detected Firebase project: ${serviceAccount.project_id}${colors.reset}`);
        
        const { confirm } = await inquirer.prompt([{
            type: 'confirm',
            name: 'confirm',
            message: `Add project '${answers.projectName}' → ${serviceAccount.project_id}?`,
            default: true
        }]);
        
        if (!confirm) {
            console.log(`${colors.yellow}Cancelled.${colors.reset}`);
            return;
        }
        
        const secureServiceAccountPath = config.copyServiceAccountKey(answers.serviceAccountPath, answers.projectName);
        
        const projectConfig = {
            name: answers.projectName,
            projectId: serviceAccount.project_id,
            databaseURL: databaseURL,
            serviceAccountPath: secureServiceAccountPath,
            apiKey: answers.apiKey,
            createdAt: new Date().toISOString()
        };
        
        config.addProject(projectConfig);
        
        const { switchNow } = await inquirer.prompt([{
            type: 'confirm',
            name: 'switchNow',
            message: 'Switch to this project now?',
            default: true
        }]);
        
        if (switchNow) {
            config.setCurrentProject(answers.projectName);
            console.log(`${colors.green}✅ Project '${answers.projectName}' added and activated.${colors.reset}`);
        } else {
            console.log(`${colors.green}✅ Project '${answers.projectName}' added.${colors.reset}`);
        }
        
    } catch (error) {
        console.log(`${colors.red}❌ Failed to add project: ${error.message}${colors.reset}`);
    }
}

function getProjectConfig() {
    return config.getCurrentProject();
}

async function showStatus() {
    const projects = config.getProjects();
    const currentProject = config.getCurrentProject();
    
    if (projects.length === 0) {
        console.log(`${colors.yellow}No Firebase projects configured.${colors.reset}`);
        console.log(`Run ${colors.cyan}firebase-p auth:setup${colors.reset} to get started.\n`);
        return;
    }
    
    console.log(`${colors.bright}🔥 Firebase CLI Plus Status${colors.reset}\n`);
    console.log(`${colors.bright}📋 Projects (${projects.length} configured):${colors.reset}`);
    
    projects.forEach(project => {
        const indicator = currentProject && currentProject.name === project.name ? 
            `${colors.green}● ACTIVE${colors.reset}` : `${colors.dim}○${colors.reset}`;
        console.log(`${indicator} ${colors.cyan}${project.name}${colors.reset} → ${project.projectId}`);
        if (currentProject && currentProject.name === project.name) {
            console.log(`    Database: ${project.databaseURL || 'Not configured'}`);
            console.log(`    API Key: ${project.apiKey ? 'Configured' : 'Not configured'}`);
        }
    });
    
    if (currentProject) {
        console.log(`\n${colors.green}✅ Ready to use Firebase commands${colors.reset}`);
    } else {
        console.log(`\n${colors.yellow}⚠️  No active project. Use ${colors.cyan}firebase-p project:switch <name>${colors.reset} to activate one.${colors.reset}`);
    }
}

async function generateCustomToken(retriever, uid) {
    console.log(`${colors.blue}Generating custom token for user: ${uid}${colors.reset}`);
    try {
        const token = await retriever.generateCustomToken(uid);
        console.log(`\n${colors.bright}=== CUSTOM TOKEN ===${colors.reset}`);
        console.log(token);
        console.log(`\n${colors.green}✓ Use this token to authenticate with Firebase Auth in your client app.${colors.reset}`);
    } catch (error) {
        console.log(`${colors.red}❌ Error generating custom token: ${error.message}${colors.reset}`);
    }
}

async function generateIdToken(retriever, uid) {
    console.log(`${colors.blue}Generating ID token for user: ${uid}${colors.reset}`);
    try {
        const idToken = await retriever.generateIdToken(uid);
        // Clean the token to remove any whitespace/newlines that could cause Postman issues
        const cleanToken = idToken.trim().replace(/\s+/g, '');
        
        console.log(`\n${colors.bright}=== ID TOKEN ===${colors.reset}`);
        console.log(cleanToken);
        console.log(`\n${colors.green}✓ Use this token in Authorization: Bearer <token> headers.${colors.reset}`);
    } catch (error) {
        console.log(`${colors.red}❌ Error generating ID token: ${error.message}${colors.reset}`);
    }
}

async function refreshIdToken(retriever, refreshToken) {
    console.log(`${colors.blue}Refreshing ID token...${colors.reset}`);
    try {
        const result = await retriever.refreshIdToken(refreshToken);
        console.log(`\n${colors.bright}=== REFRESHED ID TOKEN ===${colors.reset}`);
        console.log(result);
        console.log(`\n${colors.green}✓ Token refreshed successfully.${colors.reset}`);
    } catch (error) {
        console.log(`${colors.red}❌ Error refreshing token: ${error.message}${colors.reset}`);
    }
}

async function listUsers(retriever) {
    console.log(`${colors.blue}Listing Firebase users...${colors.reset}`);
    try {
        await retriever.listUsers();
    } catch (error) {
        console.log(`${colors.red}❌ Error listing users: ${error.message}${colors.reset}`);
    }
}

async function findUser(retriever, userInput) {
    if (isEmail(userInput)) {
        console.log(`${colors.blue}Finding user by email: ${userInput}${colors.reset}`);
        try {
            await retriever.getUserByEmail(userInput);
        } catch (error) {
            console.log(`${colors.red}❌ Error finding user: ${error.message}${colors.reset}`);
        }
    } else {
        console.log(`${colors.blue}Fetching user information for UID: ${userInput}${colors.reset}`);
        try {
            await retriever.getUserInfo(userInput);
        } catch (error) {
            console.log(`${colors.red}❌ Error fetching user: ${error.message}${colors.reset}`);
        }
    }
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
    const command = args[0];
    const params = args.slice(1);

    // Show help if no command or help is requested
    if (!command || command === 'help' || command === '--help' || command === '-h') {
        printHelp();
        return;
    }

    // Handle auth commands (don't require project config)
    if (command.startsWith('auth:')) {
        switch (command) {
            case 'auth:setup':
                await authSetupWizard();
                return;
            case 'auth:status':
                await showStatus();
                return;
            default:
                console.log(`${colors.red}Unknown auth command: ${command}${colors.reset}`);
                printHelp();
                process.exit(1);
        }
    }

    // Handle project commands (don't require project config)
    if (command.startsWith('project:')) {
        switch (command) {
            case 'project:add':
                await projectAddWizard();
                return;
            case 'project:list':
                const projects = config.getProjects();
                const currentProject = config.getCurrentProject();
                
                if (projects.length === 0) {
                    console.log(`${colors.yellow}No projects configured.${colors.reset}`);
                    console.log(`Run ${colors.cyan}firebase-p auth:setup${colors.reset} to get started.\n`);
                    return;
                }
                
                console.log(`${colors.bright}📋 Configured Projects:${colors.reset}\n`);
                projects.forEach(project => {
                    const indicator = currentProject && currentProject.name === project.name ? 
                        `${colors.green}●${colors.reset}` : `${colors.dim}○${colors.reset}`;
                    console.log(`${indicator} ${colors.cyan}${project.name}${colors.reset} → ${project.projectId}`);
                });
                
                if (currentProject) {
                    console.log(`\n${colors.green}Current: ${currentProject.name}${colors.reset}`);
                }
                return;
            case 'project:switch':
                if (params.length === 0) {
                    console.log(`${colors.red}Error: Please provide a project name to switch to.${colors.reset}`);
                    console.log('Usage: firebase-p project:switch <name>');
                    process.exit(1);
                }
                
                if (!config.projectExists(params[0])) {
                    console.log(`${colors.red}Error: Project '${params[0]}' not found.${colors.reset}`);
                    console.log(`Run ${colors.cyan}firebase-p project:list${colors.reset} to see available projects.`);
                    process.exit(1);
                }
                
                config.setCurrentProject(params[0]);
                console.log(`${colors.green}✅ Switched to project: ${params[0]}${colors.reset}`);
                return;
            default:
                console.log(`${colors.red}Unknown project command: ${command}${colors.reset}`);
                printHelp();
                process.exit(1);
        }
    }

    // Get the current project config - exit if not configured
    const projectConfig = getProjectConfig();
    if (!projectConfig) {
        console.log(`${colors.red}❌ No Firebase project configured.${colors.reset}`);
        console.log(`Run ${colors.cyan}firebase-p auth:setup${colors.reset} to get started.\n`);
        return;
    }

    const retriever = new FirebaseTokenRetriever(projectConfig);

    try {
        // Handle token commands
        if (command.startsWith('token:')) {
            switch (command) {
                case 'token:custom':
                    if (params.length === 0) {
                        console.log(`${colors.red}Error: Please provide a UID to generate token for.${colors.reset}`);
                        console.log('Usage: firebase-p token:custom <uid>');
                        process.exit(1);
                    }
                    await generateCustomToken(retriever, params[0]);
                    break;
                case 'token:id':
                    if (params.length === 0) {
                        console.log(`${colors.red}Error: Please provide a UID to generate ID token for.${colors.reset}`);
                        console.log('Usage: firebase-p token:id <uid>');
                        process.exit(1);
                    }
                    await generateIdToken(retriever, params[0]);
                    break;
                case 'token:refresh':
                    if (params.length === 0) {
                        console.log(`${colors.red}Error: Please provide a refresh token.${colors.reset}`);
                        console.log('Usage: firebase-p token:refresh <refresh_token>');
                        process.exit(1);
                    }
                    await refreshIdToken(retriever, params[0]);
                    break;
                default:
                    console.log(`${colors.red}Unknown token command: ${command}${colors.reset}`);
                    printHelp();
                    process.exit(1);
            }
        }
        // Handle user commands
        else if (command.startsWith('user:')) {
            switch (command) {
                case 'user:list':
                    await listUsers(retriever);
                    break;
                case 'user:find':
                    if (params.length === 0) {
                        console.log(`${colors.red}Error: Please provide a UID or email to find.${colors.reset}`);
                        console.log('Usage: firebase-p user:find <uid|email>');
                        process.exit(1);
                    }
                    await findUser(retriever, params[0]);
                    break;
                default:
                    console.log(`${colors.red}Unknown user command: ${command}${colors.reset}`);
                    printHelp();
                    process.exit(1);
            }
        }
        // Handle legacy commands for backward compatibility
        else {
            switch (command) {
                case 'setup':
                    console.log(`${colors.yellow}⚠️  Legacy command. Use ${colors.cyan}firebase-p auth:setup${colors.reset} instead.`);
                    await authSetupWizard();
                    break;
                case 'list':
                    console.log(`${colors.yellow}⚠️  Legacy command. Use ${colors.cyan}firebase-p user:list${colors.reset} instead.`);
                    await listUsers(retriever);
                    break;
                case 'find':
                    console.log(`${colors.yellow}⚠️  Legacy command. Use ${colors.cyan}firebase-p user:find${colors.reset} instead.`);
                    if (params.length === 0) {
                        console.log(`${colors.red}Error: Please provide a UID or email to find.${colors.reset}`);
                        console.log('Usage: firebase-p find <uid|email>');
                        process.exit(1);
                    }
                    await findUser(retriever, params[0]);
                    break;
                case 'token':
                    console.log(`${colors.yellow}⚠️  Legacy command. Use ${colors.cyan}firebase-p token:custom${colors.reset} instead.`);
                    if (params.length === 0) {
                        console.log(`${colors.red}Error: Please provide a UID to generate token for.${colors.reset}`);
                        console.log('Usage: firebase-p token <uid>');
                        process.exit(1);
                    }
                    await generateCustomToken(retriever, params[0]);
                    break;
                case 'idtoken':
                    console.log(`${colors.yellow}⚠️  Legacy command. Use ${colors.cyan}firebase-p token:id${colors.reset} instead.`);
                    if (params.length === 0) {
                        console.log(`${colors.red}Error: Please provide a UID to generate ID token for.${colors.reset}`);
                        console.log('Usage: firebase-p idtoken <uid>');
                        process.exit(1);
                    }
                    await generateIdToken(retriever, params[0]);
                    break;
                case 'refresh':
                    console.log(`${colors.yellow}⚠️  Legacy command. Use ${colors.cyan}firebase-p token:refresh${colors.reset} instead.`);
                    if (params.length === 0) {
                        console.log(`${colors.red}Error: Please provide a refresh token.${colors.reset}`);
                        console.log('Usage: firebase-p refresh <refresh_token>');
                        process.exit(1);
                    }
                    await refreshIdToken(retriever, params[0]);
                    break;
                case 'status':
                    console.log(`${colors.yellow}⚠️  Legacy command. Use ${colors.cyan}firebase-p auth:status${colors.reset} instead.`);
                    await showStatus();
                    break;
                default:
                    console.log(`${colors.red}Unknown command: ${command}${colors.reset}`);
                    printHelp();
                    process.exit(1);
            }
        }
    } catch (error) {
        console.log(`${colors.red}❌ Error: ${error.message}${colors.reset}`);
        process.exit(1);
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