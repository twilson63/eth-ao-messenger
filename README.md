# Ethereum-AO Bridge Application

## Modern UI with shadcn/ui Design System

A beautifully designed React application that enables users to send messages to AO processes using their Ethereum wallet for authentication and signing. Features a clean, professional interface built with **shadcn/ui components** and inspired by ao.arweave.net's aesthetic.

## 🎨 Design Features

### Modern UI with shadcn/ui
- ✅ **Professional Design System** - Clean, minimal interface with shadcn/ui components
- ✅ **Dark/Light Mode** - Full theme support with system preference detection
- ✅ **Card-based Layout** - Organized sections with subtle borders and shadows
- ✅ **Professional Typography** - Inter for UI, JetBrains Mono for technical content
- ✅ **Smooth Animations** - Subtle micro-interactions and transitions
- ✅ **Accessibility First** - WCAG 2.1 AA compliant with proper ARIA labels

### Custom Tags Feature
- ✅ Add up to 20 custom tags per message
- ✅ Real-time validation (no spaces in names, no duplicates)
- ✅ Tag suggestions from previously used tags
- ✅ Persistent tag history in localStorage
- ✅ Mobile-responsive tag interface
- ✅ Clear all tags with one click

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- MetaMask browser extension
- An AO Process ID to send messages to

### Installation

1. Clone the repository:
```bash
cd ethereum-ao-bridge
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your AO Process ID:
```
VITE_DEFAULT_AO_PROCESS=your_ao_process_id_here
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5173`

## 📋 Using Custom Tags

### Adding Tags
1. In the message form, click the **"+ Add Custom Tag"** button
2. Enter a tag name (no spaces allowed)
3. Enter a tag value
4. Click "Add Tag" again to add more tags (up to 20)

### Tag Validation
- Tag names cannot contain spaces
- Both name and value are required
- Duplicate tag names are not allowed
- Maximum of 20 custom tags per message

### Default Tags
The following tags are always included automatically:
- `Action: Send-Message`
- `From-Ethereum: [your-wallet-address]`

### Tag Persistence
- Successfully used tag names are saved for future suggestions
- Start typing a tag name to see suggestions from previous uses
- Tag history is stored in browser localStorage

## 📁 Project Structure

```
ethereum-ao-bridge/
├── src/
│   ├── App.tsx           # Main monolithic component with tag support
│   ├── App.css           # Component styles
│   ├── index.css         # Global styles with Tailwind
│   ├── main.tsx          # Application entry point
│   └── vite-env.d.ts     # TypeScript declarations
├── public/               # Static assets
├── PRPs/                 # Project Request Protocols
│   ├── ethereum-ao-bridge-prp.md
│   └── custom-tags-feature-prp.md
├── .env.example          # Environment variables template
├── package.json          # Dependencies and scripts
├── vite.config.ts        # Vite configuration
├── tailwind.config.js    # Tailwind CSS configuration
└── tsconfig.json         # TypeScript configuration
```

## 🏗️ Architecture: Monolithic SPA (Solution 1)

This implementation follows **Solution 1** from the PRP - a Monolithic Single-Page Application where all functionality is contained within a single React component (`App.tsx`).

### Key Components:
- **Wallet Management**: MetaMask connection and account handling
- **Message Composition**: Text input with custom tag support
- **Tag Management**: Add, edit, remove, and validate custom tags
- **AO Integration**: Send messages with Ethereum signatures
- **State Management**: React hooks for all state

## 🔧 Available Scripts

```bash
# Development
npm run dev           # Start development server
npm run build         # Build for production
npm run preview       # Preview production build

# Code Quality
npm run lint          # Run ESLint
npm run lint:fix      # Fix ESLint issues
npm run format        # Format with Prettier
npm run format:check  # Check formatting
npm run type-check    # TypeScript type checking
```

## 🎯 Features

### Core Features
- ✅ MetaMask wallet connection
- ✅ Send messages to AO processes
- ✅ Ethereum signature authentication
- ✅ Real-time connection status
- ✅ Transaction result display

### Custom Tags Feature (v1.1.0)
- ✅ Add up to 20 custom tags
- ✅ Tag validation and error messages
- ✅ Tag suggestions from history
- ✅ Persistent tag storage
- ✅ Mobile-responsive tag UI
- ✅ Clear all tags functionality

## 🔐 Security Considerations

- Never commit `.env` files with sensitive data
- Wallet connections are handled client-side only
- No private keys are stored or transmitted
- All signatures happen within MetaMask
- Tag validation prevents injection attacks

## 🛠️ Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite 5.x
- **Styling**: Tailwind CSS
- **Wallet Integration**: ethers.js v5
- **AO Integration**: @permaweb/aoconnect
- **Signature Handling**: @dha-team/arbundles
- **Code Quality**: ESLint, Prettier

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_DEFAULT_AO_PROCESS` | Default AO Process ID | No |
| `VITE_ETHEREUM_NETWORK` | Ethereum network name | No |
| `VITE_ETHEREUM_RPC_URL` | Custom RPC URL | No |
| `VITE_DEBUG_MODE` | Enable debug logging | No |

## 🚦 Usage Guide

### Basic Message Sending
1. **Connect Wallet**: Click "Connect MetaMask"
2. **Enter Process ID**: Input the AO Process ID
3. **Compose Message**: Type your message
4. **Send**: Click "Send Message" to sign and send

### Using Custom Tags
1. **Add Tags**: Click "+ Add Custom Tag"
2. **Enter Details**: Fill in tag name and value
3. **Validate**: Check for any validation errors
4. **Send with Tags**: Tags are included automatically

### Example Custom Tags
```
Name: "Content-Type" | Value: "text/plain"
Name: "Priority" | Value: "high"
Name: "Category" | Value: "announcement"
Name: "Version" | Value: "1.0"
```

## 🔄 Version History

### v2.0.0 - shadcn/ui Design System (Current)
- Complete UI redesign with shadcn/ui components
- Dark/light mode with system preference detection
- Professional card-based layout
- Improved accessibility and user experience
- Modern typography with Inter and JetBrains Mono
- Smooth animations and micro-interactions

### v1.1.0 - Custom Tags Feature
- Added inline tag editor
- Tag validation and persistence
- Tag suggestions from history
- Mobile-responsive tag UI

### v1.0.0 - Initial Release
- Basic wallet connection
- Message sending to AO
- Ethereum signature support

## 📚 Documentation

- [Architecture Overview](./ARCHITECTURE.md)
- [Setup Guide](./SETUP.md)
- [Implementation Summary](./IMPLEMENTATION_SUMMARY.md)
- [Custom Tags PRP](./PRPs/custom-tags-feature-prp.md)

## 🤝 Contributing

This is a Phase 1 implementation with custom tags support. For contributing guidelines and future development plans, please refer to the PRP documents.

## 🐛 Troubleshooting

### Common Issues

**Tags not saving:**
- Check browser localStorage is enabled
- Clear browser cache if suggestions aren't appearing

**Validation errors:**
- Ensure tag names don't contain spaces
- Check for duplicate tag names
- Verify both name and value are filled

**Message sending fails:**
- Verify all custom tags are valid
- Check wallet is connected
- Ensure Process ID is correct

## 📄 License

This project is part of the Ethereum-AO Bridge initiative.

---

**Version**: 2.0.0  
**Design System**: shadcn/ui with Radix Primitives  
**Features**: Custom Tags, Dark Mode, Professional UI  
**Status**: ✅ Production Ready