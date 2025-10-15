# Firebase CLI Plus

A powerful command-line interface for Firebase authentication with **interactive setup wizards** and **global configuration management**. No more project-by-project configuration files!

## ✨ New Features (v1.2.0)

- 🧙‍♂️ **Interactive Setup Wizards**: Guided project configuration 
- 🌍 **Global Configuration**: Cross-platform config storage with `configstore`
- 🎯 **Colon-Style Commands**: Modern CLI syntax (`auth:setup`, `user:find`)
- 🔄 **Multi-Project Support**: Switch between Firebase projects seamlessly
- 📦 **Zero Project Dependencies**: No more local config files needed

## Features

- 🔥 **Firebase Admin SDK Integration**: Direct Firebase Authentication management
- 🎯 **Custom Token Generation**: Generate custom authentication tokens for any user
- 🔐 **ID Token Generation**: Create ID tokens for API requests and testing
- 🔄 **Token Refresh**: Refresh expired ID tokens using refresh tokens
- 👤 **User Management**: Find, create, list, and delete Firebase users
- 🔍 **Smart User Lookup**: Automatically detect UID vs email input
- ✅ **Token Verification**: Verify and decode ID tokens
- 🎨 **Colored Output**: Enhanced CLI experience with colored output
- 📦 **Global CLI**: Install once, use anywhere

## Installation

Install globally via npm:

```bash
npm install -g firebase-cli-plus
```

## 🚀 Quick Start

### 1. Interactive Setup (First Time)

Run the interactive setup wizard:

```bash
firebase-p auth:setup
```

The wizard will guide you through:
- ✅ Project name (e.g., "production", "staging")
- ✅ Service account key file path
- ✅ Firebase Web API key (optional)
- ✅ Database URL (auto-generated if empty)
- ✅ Configuration confirmation

### 2. Start Using Commands

```bash
# Generate custom token for a user
firebase-p token:custom user123

# Find user by email or UID  
firebase-p user:find test@example.com

# List all users
firebase-p user:list

# Check your configuration
firebase-p auth:status
```

## 📋 Available Commands

### 🔐 Authentication
| Command | Description |
|---------|-------------|
| `auth:setup` | **Interactive setup wizard** (first time) |
| `auth:status` | Show authentication status |

### 📁 Project Management
| Command | Description |
|---------|-------------|
| `project:add` | **Add new project** (interactive) |
| `project:list` | List all configured projects |
| `project:switch <name>` | Switch to different project |

### 🎫 Token Management
| Command | Description |
|---------|-------------|
| `token:custom <uid>` | Generate custom token for Firebase Auth sign-in |
| `token:id <uid>` | Generate ID token for API requests |
| `token:refresh <token>` | Refresh expired ID token |

### 👤 User Management
| Command | Description |
|---------|-------------|
| `user:find <uid\|email>` | Get user information by UID or email (auto-detect) |
| `user:list` | List Firebase users |

### 📱 Available Aliases
- `firebase-cli-plus` (full name)
- `firebase-plus` (shorter)
- `firebase-p` (shortest) ⭐ **Recommended**

## 💡 Usage Examples

### First-Time Setup

```bash
# Interactive setup wizard
firebase-p auth:setup

🚀 Firebase CLI Plus Setup Wizard

? Enter a name for this project: production
? Path to Firebase service account key JSON file: ./serviceAccount.json
? Firebase Web API Key (optional): AIza...  
? Firebase Realtime Database URL (optional): 
✅ Detected Firebase project: my-project-12345
✅ Setup completed successfully!
```

### Multi-Project Workflow

```bash
# Add another project
firebase-p project:add

# List all projects  
firebase-p project:list
📋 Configured Projects:
● production → my-project-12345
○ staging → my-project-staging

# Switch projects
firebase-p project:switch staging
✅ Switched to project: staging
```

### Authentication & Users

```bash
# Generate custom token
firebase-p token:custom user_123
=== CUSTOM TOKEN ===
eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...

# Find user by email (auto-detected)
firebase-p user:find john@example.com

# Find user by UID (auto-detected)
firebase-p user:find ABC123xyz789

# List users
firebase-p user:list
```

### Status & Configuration

```bash
# Check configuration status
firebase-p auth:status

🔥 Firebase CLI Plus Status
📋 Projects (2 configured):
● ACTIVE production → my-project-12345
    Database: https://my-project-12345-default-rtdb.firebaseio.com/
    API Key: Configured
○ staging → my-project-staging
```

## 🔧 Configuration Storage

Configuration is stored globally using `configstore`:

- **Windows**: `%APPDATA%\configstore\firebase-cli-plus.json`  
- **macOS**: `~/Library/Preferences/firebase-cli-plus.json`
- **Linux**: `~/.config/configstore/firebase-cli-plus.json`

Service account keys are securely stored in:
`~/.config/configstore/firebase-cli-plus/credentials/`

## 🆕 Migration from v1.0.x

If you're upgrading from v1.0.x, run the setup wizard to migrate:

```bash
firebase-p auth:setup
```

### Legacy Command Support

Old commands still work with compatibility warnings:

```bash
firebase-p setup    # → Use: firebase-p auth:setup  
firebase-p list     # → Use: firebase-p user:list
firebase-p token    # → Use: firebase-p token:custom
firebase-p find     # → Use: firebase-p user:find
```

## 🔒 Security Notes

- 🔒 Service account keys provide admin access - keep them secure
- 🔒 Keys are stored in OS-specific secure locations
- 🔒 Never commit service account keys to version control
- 🔒 Custom tokens are signed by your service account
- 🔒 ID tokens are valid for 1 hour by default

## 📖 Firebase Setup Guide

### Getting Service Account Key

1. Open [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Go to **Project Settings** (⚙️ gear icon)
4. Navigate to **Service Accounts** tab
5. Click **Generate New Private Key**
6. Download the JSON file and keep it secure

### Getting Web API Key (Optional)

1. In Firebase Console → **Project Settings**
2. Go to **General** tab
3. Scroll to **Web API Key**  
4. Copy the key for the setup wizard

## 🚀 What's New in v1.2.0

- ✅ **Interactive Setup Wizard**: No more manual config files
- ✅ **Global Configuration**: Works from any directory
- ✅ **Multi-Project Support**: Switch between Firebase projects
- ✅ **Modern CLI Structure**: Colon-style commands (`auth:setup`)
- ✅ **Cross-Platform Storage**: Uses `configstore` for configuration
- ✅ **Backward Compatibility**: Legacy commands still work
- ✅ **Enhanced UX**: Better error messages and colored output

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -am 'Add some feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🆘 Support

- 🐛 **Issues**: [GitHub Issues](https://github.com/sm-saikat/firebase-cli-plus/issues)
- 📖 **Documentation**: [README.md](https://github.com/sm-saikat/firebase-cli-plus)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/sm-saikat/firebase-cli-plus/discussions)

---

Made with ❤️ for the Firebase community