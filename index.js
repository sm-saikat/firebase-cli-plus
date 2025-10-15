// Backward compatibility - import from the new library structure
const FirebaseTokenRetriever = require('./lib/firebase-token-retriever');

// Export for use as module (backward compatibility)
module.exports = FirebaseTokenRetriever;

// CLI usage (backward compatibility)
async function main() {
    console.log('⚠️  DEPRECATION NOTICE: Direct usage of index.js is deprecated.');
    console.log('   Please install globally: npm install -g firebase-cli-plus');
    console.log('   Then use: firebase-cli-plus <command> or fcli <command>');
    console.log('');
    
    // Forward to the new CLI for backward compatibility
    const cli = require('./bin/cli');
    await cli();
}

// Run CLI if called directly
if (require.main === module) {
    main();
}