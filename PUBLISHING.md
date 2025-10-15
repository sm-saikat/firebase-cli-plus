# Firebase CLI Plus - Publishing Guide

## 📦 Publishing to NPM

### Prerequisites
1. Create an npm account at https://npmjs.com
2. Login to npm: `npm login`
3. Ensure you're a maintainer of the package (or use a different package name)

### Publishing Steps

1. **Test the package locally:**
   ```bash
   npm pack
   npm install -g ./firebase-cli-plus-1.0.0.tgz
   firebase-cli-plus --help
   ```

2. **Update version (if needed):**
   ```bash
   npm version patch  # 1.0.0 -> 1.0.1
   npm version minor  # 1.0.0 -> 1.1.0
   npm version major  # 1.0.0 -> 2.0.0
   ```

3. **Publish to npm:**
   ```bash
   npm publish
   ```

4. **Verify the package:**
   ```bash
   npm install -g firebase-cli-plus
   firebase-cli-plus --version
   ```

### Development Commands

- `npm pack` - Create a tarball for testing
- `node bin/cli.js --help` - Test CLI locally
- `npm run prepublishOnly` - Run pre-publish checks

### Files included in package:
- `bin/cli.js` - CLI entry point
- `lib/firebase-token-retriever.js` - Core library
- `README.md` - Documentation
- `LICENSE` - MIT license
- `.env.example` - Configuration template

### Environment Setup for Users:
After installation, users need to:
1. Create `serviceAccountKey.json` in their project
2. Create `.env` file with Firebase config
3. Run commands like `firebase-cli-plus token user123`

### Security Notes:
- Service account keys are never included in the package
- Users must provide their own Firebase credentials
- All sensitive files are in .gitignore and .npmignore