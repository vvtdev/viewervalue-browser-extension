# ViewerValue Browser Extension

**Earn VVT tokens while browsing your favorite sites.**

---

## Overview

ViewerValue is a browser extension that rewards you with VVT (ViewerValue Token) cryptocurrency for your attention on supported social media platforms. The extension includes a built-in wallet, AI assistant, and one-click staking functionality.

## Features

### 💰 Earn While You Browse
- Earn 1 VVT per minute on supported platforms
- Automatic tracking with privacy-first approach
- Real-time earnings display
- Daily earning statistics

### 🔒 Integrated Wallet
- Create new wallet or import existing
- Secure encrypted storage
- Send and receive VVT tokens
- View transaction history
- Multi-chain support

### 📈 One-Click Staking
- 5 staking tiers (Bronze to Diamond)
- Up to 18% APY on Diamond tier
- Flexible lock periods
- Automatic rewards calculation
- Easy unstaking

### 🧠 AI Assistant (Coming Soon)
- Contextual intelligence
- Self-checking mechanism
- Fact verification
- Confidence scoring

### Supported Platforms

- YouTube
- Facebook
- Instagram
- TikTok
- Twitter/X

## Installation

### From Chrome Web Store (Recommended)
1. Visit the [ViewerValue Extension](https://chrome.google.com/webstore) page
2. Click "Add to Chrome"
3. Follow the setup wizard

### Manual Installation (Developer Mode)

1. **Download the extension:**
   ```bash
   git clone https://github.com/vvtdev/viewervalue-extension.git
   cd viewervalue-extension
   ```

2. **Load in Chrome/Edge:**
   - Open `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `viewervalue-extension` folder

3. **Load in Firefox:**
   - Open `about:debugging#/runtime/this-firefox`
   - Click "Load Temporary Add-on"
   - Select the `manifest.json` file

## Getting Started

### First Time Setup

1. **Click the extension icon** in your browser toolbar
2. **Create a new wallet:**
   - Click "Create Wallet"
   - Save your 12-word recovery phrase (IMPORTANT!)
   - Set a strong password
3. **Or import existing wallet:**
   - Click "Import Wallet"
   - Enter your recovery phrase
   - Set a password

### Start Earning

1. Visit any supported platform (YouTube, Facebook, etc.)
2. Browse normally - the extension tracks your time automatically
3. Watch your VVT balance grow in real-time
4. Earnings are credited every minute

### Staking Your VVT

1. Click the extension icon
2. Click "Stake" button
3. Choose your staking tier:
   - **Bronze:** 100+ VVT, 30 days, 8.5% APY
   - **Silver:** 500+ VVT, 60 days, 10.5% APY
   - **Gold:** 1,000+ VVT, 90 days, 12.5% APY
   - **Platinum:** 5,000+ VVT, 180 days, 15% APY
   - **Diamond:** 10,000+ VVT, 365 days, 18% APY
4. Enter amount and lock period
5. Confirm with your password

## Project Structure

```
viewervalue-extension/
├── manifest.json           # Extension configuration
├── background/
│   └── service-worker.js   # Background tasks and tracking
├── content/
│   └── attention-tracker.js # Content script for platform tracking
├── popup/
│   ├── popup.html          # Extension popup UI
│   ├── popup.css           # Classic professional styling
│   └── popup.js            # Popup interactions
├── lib/
│   ├── wallet.js           # Wallet management
│   ├── attention.js        # Attention tracking logic
│   └── staking.js          # Staking functionality
├── icons/
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## Technical Details

### Manifest Version
- Uses Manifest V3 (latest standard)
- Compatible with Chrome, Edge, Brave, and other Chromium browsers
- Firefox compatible with minor adjustments

### Permissions
- `storage` - Store wallet and settings
- `tabs` - Track active tab for earnings
- `activeTab` - Check current platform
- `alarms` - Periodic tracking checks
- `notifications` - Earning notifications

### Privacy & Security
- **No content tracking** - Only tracks time spent, not what you view
- **Encrypted storage** - Private keys encrypted with your password
- **Local-first** - All data stored locally on your device
- **Open source** - Code is publicly auditable

### Token Information
- **Contract:** 0x38EA6b550DD33c9Cf9aC65721F71BbFb37c70DCa
- **Network:** Ethereum Mainnet
- **Total Supply:** 1,000,000 VVT
- **Current Price:** $0.10 USD

## Development

### Prerequisites
- Node.js 18+ (for development tools)
- Chrome/Edge/Firefox browser
- Git

### Setup Development Environment

```bash
# Clone repository
git clone https://github.com/vvtdev/viewervalue-extension.git
cd viewervalue-extension

# No build step required - pure JavaScript
# Just load the extension in developer mode
```

### Testing

1. Load extension in developer mode
2. Visit supported platforms
3. Check console for debug messages
4. Test all features (wallet, staking, etc.)

### Building for Production

The extension is ready to use as-is. For distribution:

1. **Zip the extension:**
   ```bash
   zip -r viewervalue-extension.zip . -x "*.git*" -x "*.DS_Store" -x "node_modules/*"
   ```

2. **Submit to stores:**
   - Chrome Web Store: https://chrome.google.com/webstore/devconsole
   - Firefox Add-ons: https://addons.mozilla.org/developers
   - Edge Add-ons: https://partner.microsoft.com/dashboard

## Roadmap

### Version 1.0 (Current)
- [x] Attention tracking on 6 platforms
- [x] Integrated wallet
- [x] Staking functionality
- [x] Classic professional UI
- [x] Real-time earnings

### Version 1.1 (Next)
- [ ] AI Assistant integration
- [ ] Transaction history view
- [ ] Staking history and management
- [ ] Export data functionality
- [ ] Dark mode

### Version 2.0 (Future)
- [ ] More supported platforms
- [ ] Hardware wallet support
- [ ] Multi-language support
- [ ] Advanced analytics
- [ ] Referral system

## FAQ

### How do I earn VVT?
Simply browse supported platforms (YouTube, Facebook, Instagram, TikTok, Twitter) while the extension is active. You earn 1 VVT per minute.

### Is my data safe?
Yes! We only track time spent on platforms, not content viewed. Your wallet is encrypted and stored locally. We never have access to your private keys.

### What if I lose my recovery phrase?
Unfortunately, if you lose your recovery phrase and forget your password, your wallet cannot be recovered. Always keep your recovery phrase safe!

### Can I use multiple devices?
Yes! Import your wallet on each device using your recovery phrase. Your VVT balance will sync across devices.

### How do I withdraw VVT?
Use the "Send" feature to transfer VVT to any Ethereum address, including exchanges that support VVT.

### What happens if I unstake early?
You can unstake anytime, but unstaking before the lock period ends incurs a 10% penalty on the staked amount. Rewards are pro-rated based on time staked.

## Support

- **Website:** https://viewervalue.net
- **Documentation:** https://docs.viewervalue.net
- **Email:** support@viewervalue.net
- **GitHub Issues:** https://github.com/vvtdev/viewervalue-extension/issues

## License

© 2025 ViewerValue Technologies LLC. All rights reserved.

## Contributing

We welcome contributions! Please read our contributing guidelines before submitting pull requests.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Disclaimer

Cryptocurrency investments carry risk. VVT token value may fluctuate. Only stake what you can afford to lose. This extension is provided as-is without warranty.

---

**Start earning today!** Install ViewerValue and turn your browsing time into real value.

