# Changelog

All notable changes to firebase-cli-plus will be documented in this file.

## [1.2.1] - 2025-10-15

### Improved
- **Enhanced Error Handling**: Firebase permission errors now show user-friendly, actionable messages
- **Better UX**: Replaced verbose JSON error outputs with clean, helpful guidance  
- **Permission Guidance**: Added specific instructions for fixing common Firebase IAM permission issues

### Fixed
- Permission denied errors now provide clear steps to resolve issues
- Service account permission errors show relevant Google Cloud Console links
- Error messages are now clean and readable instead of showing raw JSON responses

### Before vs After
**Before:**
```
Error: Raw server response: "{"error":{"code":403,"message":"Caller does not have required permission..."}}}"
```

**After:**  
```
❌ Permission denied: Your service account needs additional permissions.
   Required role: Service Usage Consumer
   
   To fix this:
   1. Go to Google Cloud Console: https://console.cloud.google.com
   2. Select your project  
   3. Go to IAM & Admin → IAM
   4. Find your service account and add the "Service Usage Consumer" role
   5. Wait a few minutes for permissions to propagate
```

## [1.2.0] - 2025-10-15

### Added
- **Interactive Setup Wizards**: `firebase-p auth:setup` with guided configuration
- **Global Configuration**: Cross-platform config storage with configstore
- **Multi-Project Support**: Switch between Firebase projects seamlessly  
- **Colon-Style Commands**: Modern CLI syntax (`auth:setup`, `user:find`)
- **Project Management**: `project:add`, `project:list`, `project:switch` commands

### Changed
- **Zero Dependencies**: No more local config files needed
- **Enhanced UX**: Better error messages and colored output
- **Backward Compatibility**: Legacy commands still work with deprecation warnings

### Technical
- Added configstore@6.0.0 for cross-platform configuration
- Added inquirer@8.2.6 for interactive prompts
- Added fs-extra@11.3.2 for enhanced file operations
- New ConfigManager class for configuration management

## [1.0.1] - 2025-10-15

### Added
- Initial release with basic Firebase Auth operations
- Custom token generation
- ID token generation  
- User management (find, list, create, delete)
- Token verification
- Environment-based configuration