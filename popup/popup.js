// ViewerValue Browser Extension - Popup Script
// Handles UI interactions and communication with background script

// State
let currentScreen = 'loading';
let walletAddress = null;
let balance = { vvt: 0, eth: 0 };
let stats = { totalEarned: 0, totalMinutes: 0 };

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  console.log('ViewerValue popup loaded');
  
  // Check if wallet exists
  await checkWalletStatus();
  
  // Setup event listeners
  setupEventListeners();
  
  // Start updates
  startUpdates();
});

// Check wallet status
async function checkWalletStatus() {
  try {
    const { wallet } = await chrome.storage.local.get(['wallet']);
    
    if (wallet && wallet.address) {
      // Wallet exists, show dashboard
      walletAddress = wallet.address;
      await loadDashboard();
      showScreen('dashboard');
    } else {
      // No wallet, show welcome
      showScreen('welcome');
    }
  } catch (error) {
    console.error('Failed to check wallet status:', error);
    showScreen('welcome');
  }
}

// Load dashboard data
async function loadDashboard() {
  try {
    // Get balance
    const response = await chrome.runtime.sendMessage({ action: 'getWalletBalance' });
    if (response.success) {
      balance = response.balance;
      updateBalanceDisplay();
    }
    
    // Get stats
    const statsResponse = await chrome.runtime.sendMessage({ action: 'getStats' });
    if (statsResponse.success) {
      stats = statsResponse.data.stats;
      updateStatsDisplay();
    }
    
    // Get current activity
    await updateActivityDisplay();
  } catch (error) {
    console.error('Failed to load dashboard:', error);
  }
}

// Update balance display
function updateBalanceDisplay() {
  const totalBalanceEl = document.getElementById('totalBalance');
  const balanceUSDEl = document.getElementById('balanceUSD');
  const availableBalanceEl = document.getElementById('availableBalance');
  
  if (totalBalanceEl) {
    totalBalanceEl.textContent = `${balance.vvt.toFixed(2)} VVT`;
  }
  
  if (balanceUSDEl) {
    const usdValue = balance.vvt * 0.10; // $0.10 per VVT
    balanceUSDEl.textContent = `$${usdValue.toFixed(2)} USD`;
  }
  
  if (availableBalanceEl) {
    availableBalanceEl.textContent = balance.vvt.toFixed(2);
  }
}

// Update stats display
function updateStatsDisplay() {
  const todayEarningsEl = document.getElementById('todayEarnings');
  const totalEarnedEl = document.getElementById('totalEarned');
  const totalMinutesEl = document.getElementById('totalMinutes');
  
  if (todayEarningsEl) {
    // Calculate today's earnings (placeholder)
    todayEarningsEl.textContent = `${(stats.totalEarned % 100).toFixed(2)} VVT`;
  }
  
  if (totalEarnedEl) {
    totalEarnedEl.textContent = `${stats.totalEarned.toFixed(2)} VVT`;
  }
  
  if (totalMinutesEl) {
    totalMinutesEl.textContent = `${stats.totalMinutes} min`;
  }
}

// Update activity display
async function updateActivityDisplay() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    const activityCard = document.getElementById('activityCard');
    const activityPlatform = document.getElementById('activityPlatform');
    const activityTime = document.getElementById('activityTime');
    
    if (!tab || !tab.url) {
      activityCard.classList.remove('active');
      activityPlatform.textContent = 'Not tracking';
      activityTime.textContent = '--:--';
      return;
    }
    
    // Check if on supported platform
    const supportedPlatforms = [
      { domain: 'youtube.com', name: 'YouTube' },
      { domain: 'facebook.com', name: 'Facebook' },
      { domain: 'instagram.com', name: 'Instagram' },
      { domain: 'tiktok.com', name: 'TikTok' },
      { domain: 'twitter.com', name: 'Twitter' },
      { domain: 'x.com', name: 'X' }
    ];
    
    const platform = supportedPlatforms.find(p => tab.url.includes(p.domain));
    
    if (platform) {
      activityCard.classList.add('active');
      activityPlatform.textContent = `Tracking on ${platform.name}`;
      
      // Get session start time
      const { currentSession } = await chrome.storage.local.get(['currentSession']);
      
      if (currentSession && currentSession.startTime) {
        const elapsed = Date.now() - currentSession.startTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        activityTime.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      } else {
        activityTime.textContent = '0:00';
      }
    } else {
      activityCard.classList.remove('active');
      activityPlatform.textContent = 'Not on supported platform';
      activityTime.textContent = '--:--';
    }
  } catch (error) {
    console.error('Failed to update activity:', error);
  }
}

// Setup event listeners
function setupEventListeners() {
  // Welcome screen
  document.getElementById('createWalletBtn')?.addEventListener('click', () => {
    generateSeedPhrase();
    showScreen('createWallet');
  });
  
  document.getElementById('importWalletBtn')?.addEventListener('click', () => {
    showScreen('importWallet');
  });
  
  // Create wallet
  document.getElementById('savedSeedCheckbox')?.addEventListener('change', (e) => {
    document.getElementById('confirmCreateBtn').disabled = !e.target.checked;
  });
  
  document.getElementById('confirmCreateBtn')?.addEventListener('click', createWallet);
  
  // Import wallet
  document.getElementById('confirmImportBtn')?.addEventListener('click', importWallet);
  
  // Dashboard actions
  document.getElementById('sendBtn')?.addEventListener('click', () => showScreen('send'));
  document.getElementById('receiveBtn')?.addEventListener('click', () => {
    document.getElementById('walletAddress').textContent = walletAddress;
    showScreen('receive');
  });
  document.getElementById('stakeBtn')?.addEventListener('click', () => showScreen('stake'));
  document.getElementById('settingsBtn')?.addEventListener('click', () => showScreen('settings'));
  document.getElementById('aiBtn')?.addEventListener('click', () => alert('AI Assistant coming soon!'));
  document.getElementById('historyBtn')?.addEventListener('click', () => alert('History view coming soon!'));
  
  // Send
  document.getElementById('confirmSendBtn')?.addEventListener('click', sendTransaction);
  
  // Receive
  document.getElementById('copyAddressBtn')?.addEventListener('click', copyAddress);
  
  // Stake
  document.getElementById('stakeAmount')?.addEventListener('input', calculateStakeEstimate);
  document.getElementById('stakeLockPeriod')?.addEventListener('change', calculateStakeEstimate);
  document.getElementById('confirmStakeBtn')?.addEventListener('click', stakeVVT);
  document.getElementById('viewStakesBtn')?.addEventListener('click', () => alert('Stakes view coming soon!'));
  
  // Back buttons
  document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => showScreen('dashboard'));
  });
  
  // Settings
  document.getElementById('trackingToggle')?.addEventListener('change', updateSettings);
  document.getElementById('notificationsToggle')?.addEventListener('change', updateSettings);
  document.getElementById('darkModeToggle')?.addEventListener('change', updateSettings);
}

// Show screen
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  
  const screen = document.getElementById(screenId);
  if (screen) {
    screen.classList.add('active');
    currentScreen = screenId;
  }
}

// Generate seed phrase
function generateSeedPhrase() {
  const words = [
    'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
    'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
    'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual'
  ];
  
  const seedPhrase = [];
  for (let i = 0; i < 12; i++) {
    seedPhrase.push(words[Math.floor(Math.random() * words.length)]);
  }
  
  const seedPhraseEl = document.getElementById('seedPhrase');
  seedPhraseEl.innerHTML = '';
  
  seedPhrase.forEach((word, index) => {
    const wordEl = document.createElement('div');
    wordEl.className = 'seed-word';
    wordEl.textContent = `${index + 1}. ${word}`;
    seedPhraseEl.appendChild(wordEl);
  });
  
  // Store temporarily
  seedPhraseEl.dataset.seedPhrase = seedPhrase.join(' ');
}

// Create wallet
async function createWallet() {
  try {
    const password = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const seedPhrase = document.getElementById('seedPhrase').dataset.seedPhrase;
    
    if (!password || !confirmPassword) {
      alert('Please enter a password');
      return;
    }
    
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    
    if (password.length < 8) {
      alert('Password must be at least 8 characters');
      return;
    }
    
    // Create wallet via background script
    const response = await chrome.runtime.sendMessage({
      action: 'createWallet',
      password: password
    });
    
    if (response.success) {
      walletAddress = response.wallet.address;
      alert('Wallet created successfully! Make sure you saved your recovery phrase.');
      await loadDashboard();
      showScreen('dashboard');
    } else {
      alert('Failed to create wallet: ' + response.error);
    }
  } catch (error) {
    console.error('Failed to create wallet:', error);
    alert('Failed to create wallet');
  }
}

// Import wallet
async function importWallet() {
  try {
    const seedPhrase = document.getElementById('importSeedPhrase').value.trim();
    const password = document.getElementById('importPassword').value;
    
    if (!seedPhrase) {
      alert('Please enter your recovery phrase');
      return;
    }
    
    if (!password) {
      alert('Please enter a password');
      return;
    }
    
    // Import wallet via background script
    const response = await chrome.runtime.sendMessage({
      action: 'importWallet',
      seedPhrase: seedPhrase,
      password: password
    });
    
    if (response.success) {
      alert('Wallet imported successfully!');
      await checkWalletStatus();
    } else {
      alert('Failed to import wallet: ' + response.error);
    }
  } catch (error) {
    console.error('Failed to import wallet:', error);
    alert('Failed to import wallet');
  }
}

// Send transaction
async function sendTransaction() {
  try {
    const address = document.getElementById('sendAddress').value;
    const amount = parseFloat(document.getElementById('sendAmount').value);
    const password = document.getElementById('sendPassword').value;
    
    if (!address || !amount || !password) {
      alert('Please fill in all fields');
      return;
    }
    
    if (amount > balance.vvt) {
      alert('Insufficient balance');
      return;
    }
    
    const response = await chrome.runtime.sendMessage({
      action: 'sendTransaction',
      to: address,
      amount: amount,
      password: password
    });
    
    if (response.success) {
      alert(`Transaction sent! Hash: ${response.txHash}`);
      await loadDashboard();
      showScreen('dashboard');
    } else {
      alert('Transaction failed: ' + response.error);
    }
  } catch (error) {
    console.error('Failed to send transaction:', error);
    alert('Transaction failed');
  }
}

// Copy address
function copyAddress() {
  const address = document.getElementById('walletAddress').textContent;
  navigator.clipboard.writeText(address);
  
  const btn = document.getElementById('copyAddressBtn');
  btn.textContent = 'Copied!';
  setTimeout(() => {
    btn.textContent = 'Copy Address';
  }, 2000);
}

// Calculate stake estimate
function calculateStakeEstimate() {
  const amount = parseFloat(document.getElementById('stakeAmount').value) || 0;
  const lockDays = parseInt(document.getElementById('stakeLockPeriod').value) || 30;
  
  // Get APY based on amount
  let apy = 8.5; // Bronze
  if (amount >= 10000) apy = 18; // Diamond
  else if (amount >= 5000) apy = 15; // Platinum
  else if (amount >= 1000) apy = 12.5; // Gold
  else if (amount >= 500) apy = 10.5; // Silver
  
  // Calculate rewards
  const annualRewards = amount * (apy / 100);
  const dailyRewards = annualRewards / 365;
  const totalRewards = dailyRewards * lockDays;
  
  document.getElementById('stakeEstimate').textContent = `${totalRewards.toFixed(2)} VVT`;
}

// Stake VVT
async function stakeVVT() {
  try {
    const amount = parseFloat(document.getElementById('stakeAmount').value);
    const lockDays = parseInt(document.getElementById('stakeLockPeriod').value);
    const password = document.getElementById('stakePassword').value;
    
    if (!amount || !lockDays || !password) {
      alert('Please fill in all fields');
      return;
    }
    
    if (amount < 100) {
      alert('Minimum stake is 100 VVT');
      return;
    }
    
    if (amount > balance.vvt) {
      alert('Insufficient balance');
      return;
    }
    
    const response = await chrome.runtime.sendMessage({
      action: 'stakeVVT',
      amount: amount,
      lockPeriod: lockDays,
      password: password
    });
    
    if (response.success) {
      alert('VVT staked successfully!');
      await loadDashboard();
      showScreen('dashboard');
    } else {
      alert('Staking failed: ' + response.error);
    }
  } catch (error) {
    console.error('Failed to stake:', error);
    alert('Staking failed');
  }
}

// Update settings
async function updateSettings() {
  try {
    const settings = {
      trackingEnabled: document.getElementById('trackingToggle').checked,
      notificationsEnabled: document.getElementById('notificationsToggle').checked,
      darkMode: document.getElementById('darkModeToggle').checked
    };
    
    await chrome.runtime.sendMessage({
      action: 'updateSettings',
      settings: settings
    });
  } catch (error) {
    console.error('Failed to update settings:', error);
  }
}

// Start periodic updates
function startUpdates() {
  // Update every 5 seconds
  setInterval(async () => {
    if (currentScreen === 'dashboard') {
      await loadDashboard();
    }
  }, 5000);
  
  // Update activity every second
  setInterval(async () => {
    if (currentScreen === 'dashboard') {
      await updateActivityDisplay();
    }
  }, 1000);
}

