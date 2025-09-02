# Setup Guide: Ethereum-AO Bridge

## Prerequisites Checklist

Before starting, ensure you have:

- [ ] Node.js 18.0.0 or higher
- [ ] npm 9.0.0 or higher  
- [ ] Git installed
- [ ] MetaMask browser extension
- [ ] A code editor (VS Code recommended)
- [ ] An AO Process ID (for testing)

## Step-by-Step Installation

### 1. Verify Prerequisites

```bash
# Check Node.js version
node --version  # Should be 18.0.0 or higher

# Check npm version
npm --version   # Should be 9.0.0 or higher
```

### 2. Clone or Navigate to Project

```bash
# If starting fresh
cd ethereum-ao-bridge

# Or if cloning
git clone <repository-url>
cd ethereum-ao-bridge
```

### 3. Install Dependencies

```bash
# Install all project dependencies
npm install

# This installs:
# - React and React DOM
# - TypeScript
# - Vite build tool
# - Tailwind CSS
# - Ethereum libraries
# - AO Connect
# - Development tools
```

### 4. Environment Configuration

```bash
# Copy the example environment file
cp .env.example .env
```

Edit `.env` file with your configuration:

```env
# Required for full functionality
VITE_DEFAULT_AO_PROCESS=your_process_id_here

# Optional configurations
VITE_ETHEREUM_NETWORK=mainnet
VITE_ETHEREUM_RPC_URL=
VITE_DEBUG_MODE=false
```

### 5. MetaMask Setup

1. Install MetaMask from [metamask.io](https://metamask.io)
2. Create or import a wallet
3. Switch to desired network (Mainnet/Testnet)
4. Ensure you have some ETH for gas fees

### 6. Start Development Server

```bash
# Start the Vite development server
npm run dev

# You should see:
# VITE v5.x.x  ready in xxx ms
# ➜  Local:   http://localhost:5173/
# ➜  Network: http://xxx.xxx.x.x:5173/
```

### 7. Access the Application

1. Open your browser (Chrome/Firefox/Brave recommended)
2. Navigate to `http://localhost:5173`
3. You should see the Ethereum-AO Bridge interface

## Common Setup Issues

### Issue: npm install fails

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Issue: Port 5173 is already in use

```bash
# Use a different port
npm run dev -- --port 3000

# Or kill the process using port 5173
lsof -ti:5173 | xargs kill -9  # macOS/Linux
```

### Issue: MetaMask not detected

1. Ensure MetaMask is installed and unlocked
2. Refresh the page
3. Check if MetaMask is enabled for the site
4. Try a different browser

### Issue: TypeScript errors

```bash
# Run type checking
npm run type-check

# If errors persist, restart VS Code or your IDE
```

### Issue: Tailwind styles not working

```bash
# Ensure Tailwind is properly configured
npm run build

# Check if postcss.config.js exists
ls postcss.config.js

# Restart the dev server
npm run dev
```

## VS Code Recommended Extensions

For the best development experience, install these extensions:

1. **ESLint** - Linting support
2. **Prettier** - Code formatting
3. **Tailwind CSS IntelliSense** - Tailwind autocomplete
4. **TypeScript Vue Plugin** - Better TS support

## Build for Production

```bash
# Create production build
npm run build

# Preview production build locally
npm run preview

# Build output will be in dist/ directory
```

## Deployment Options

### Static Hosting Services

The built application can be deployed to:

- **Vercel**: `npx vercel`
- **Netlify**: Drag and drop `dist/` folder
- **GitHub Pages**: Use GitHub Actions
- **Cloudflare Pages**: Connect repository
- **AWS S3 + CloudFront**: Upload `dist/` to S3

### Environment Variables in Production

Remember to set environment variables in your hosting platform:

- Vercel: Project Settings → Environment Variables
- Netlify: Site Settings → Environment Variables
- Others: Check platform documentation

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint
npm run lint:fix

# Format code
npm run format
npm run format:check

# Type checking
npm run type-check
```

## Testing the Application

### Manual Testing Checklist

1. **Wallet Connection**
   - [ ] Connect MetaMask successfully
   - [ ] Display connected address
   - [ ] Handle disconnect properly

2. **Message Sending**
   - [ ] Enter valid Process ID
   - [ ] Type message content
   - [ ] Sign transaction in MetaMask
   - [ ] Receive success confirmation

3. **Error Handling**
   - [ ] Show error for no MetaMask
   - [ ] Handle rejected transactions
   - [ ] Display network errors

## Troubleshooting Checklist

- [ ] Node.js version is 18+
- [ ] All dependencies installed
- [ ] `.env` file exists and configured
- [ ] MetaMask is installed and unlocked
- [ ] Correct network selected in MetaMask
- [ ] No TypeScript errors
- [ ] Development server running
- [ ] Browser console checked for errors

## Getting Help

If you encounter issues:

1. Check the browser console for errors
2. Review the [README.md](./README.md)
3. Verify all prerequisites are met
4. Restart the development server
5. Clear browser cache and cookies

## Next Steps

Once setup is complete:

1. Test wallet connection
2. Send a test message to an AO process
3. Explore the codebase in `src/App.tsx`
4. Review the architecture in [ARCHITECTURE.md](./ARCHITECTURE.md)
5. Check future phases in the [PRP document](../PRPs/ethereum-ao-bridge-prp.md)