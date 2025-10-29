// ViewerValue Browser Extension - Background Service Worker
// Handles attention tracking, wallet management, and background tasks

import { WalletManager } from '../lib/wallet.js';
import { AttentionManager } from '../lib/attention.js';
import { StakingManager } from '../lib/staking.js';

// Initialize managers
const wallet = new WalletManager();
const attention = new AttentionManager();
const staking = new StakingManager();

// Constants
const VVT_PER_MINUTE = 1;
const CHECK_INTERVAL = 60000; // 1 minute in milliseconds

// Extension installation
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('ViewerValue Extension installed:', details.reason);
  
  if (details.reason === 'install') {
    // First-time installation
    await initializeExtension();
  } else if (details.reason === 'update') {
    // Extension updated
    console.log('Extension updated to version:', chrome.runtime.getManifest().version);
  }
  
  // Set up periodic alarms
  chrome.alarms.create('checkAttention', { periodInMinutes: 1 });
  chrome.alarms.create('syncWallet', { periodInMinutes: 5 });
});

// Initialize extension on first install
async function initializeExtension() {
  try {
    // Set default settings
    await chrome.storage.local.set({
      settings: {
        trackingEnabled: true,
        notificationsEnabled: true,
        darkMode: false,
        autoStake: false
      },
      stats: {
        totalEarned: 0,
        totalMinutes: 0,
        lastSync: Date.now()
      },
      tracking: {
        currentSite: null,
        startTime: null,
        dailyEarnings: 0,
        lastResetDate: new Date().toDateString()
      }
    });
    
    // Show welcome notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: '../icons/icon128.png',
      title: 'Welcome to ViewerValue!',
      message: 'Start browsing supported sites to earn VVT tokens.'
    });
    
    console.log('Extension initialized successfully');
  } catch (error) {
    console.error('Failed to initialize extension:', error);
  }
}

// Handle alarm events
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'checkAttention') {
    await processAttentionTracking();
  } else if (alarm.name === 'syncWallet') {
    await wallet.syncBalance();
  }
});

// Process attention tracking
async function processAttentionTracking() {
  try {
    const { settings, tracking } = await chrome.storage.local.get(['settings', 'tracking']);
    
    if (!settings.trackingEnabled) {
      return;
    }
    
    // Get active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) {
      return;
    }
    
    // Check if tab is on a supported platform
    const supportedPlatforms = [
      'youtube.com',
      'facebook.com',
      'instagram.com',
      'tiktok.com',
      'twitter.com',
      'x.com'
    ];
    
    const isSupported = supportedPlatforms.some(platform => 
      tab.url && tab.url.includes(platform)
    );
    
    if (isSupported && tab.active) {
      // Award VVT for the minute
      await awardVVT(VVT_PER_MINUTE, tab.url);
    }
  } catch (error) {
    console.error('Error processing attention tracking:', error);
  }
}

// Award VVT tokens
async function awardVVT(amount, url) {
  try {
    const { stats, tracking } = await chrome.storage.local.get(['stats', 'tracking']);
    
    // Check daily reset
    const today = new Date().toDateString();
    if (tracking.lastResetDate !== today) {
      tracking.dailyEarnings = 0;
      tracking.lastResetDate = today;
    }
    
    // Update earnings
    stats.totalEarned += amount;
    stats.totalMinutes += 1;
    tracking.dailyEarnings += amount;
    
    // Save to storage
    await chrome.storage.local.set({ stats, tracking });
    
    // Update wallet balance
    await wallet.addEarnings(amount);
    
    // Send notification every 10 VVT
    if (stats.totalEarned % 10 === 0) {
      const { settings } = await chrome.storage.local.get(['settings']);
      if (settings.notificationsEnabled) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: '../icons/icon128.png',
          title: 'VVT Earned!',
          message: `You've earned ${stats.totalEarned} VVT total!`
        });
      }
    }
    
    console.log(`Awarded ${amount} VVT. Total: ${stats.totalEarned}`);
  } catch (error) {
    console.error('Error awarding VVT:', error);
  }
}

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  (async () => {
    try {
      switch (request.action) {
        case 'getStats':
          const stats = await chrome.storage.local.get(['stats', 'tracking']);
          sendResponse({ success: true, data: stats });
          break;
          
        case 'getWalletBalance':
          const balance = await wallet.getBalance();
          sendResponse({ success: true, balance });
          break;
          
        case 'createWallet':
          const walletData = await wallet.create(request.password);
          sendResponse({ success: true, wallet: walletData });
          break;
          
        case 'importWallet':
          await wallet.import(request.seedPhrase, request.password);
          sendResponse({ success: true });
          break;
          
        case 'sendTransaction':
          const txHash = await wallet.sendTransaction(request.to, request.amount, request.password);
          sendResponse({ success: true, txHash });
          break;
          
        case 'stakeVVT':
          const stakeResult = await staking.stake(request.amount, request.lockPeriod, request.password);
          sendResponse({ success: true, stake: stakeResult });
          break;
          
        case 'unstakeVVT':
          const unstakeResult = await staking.unstake(request.stakeId, request.password);
          sendResponse({ success: true, result: unstakeResult });
          break;
          
        case 'getStakes':
          const stakes = await staking.getUserStakes();
          sendResponse({ success: true, stakes });
          break;
          
        case 'updateSettings':
          await chrome.storage.local.set({ settings: request.settings });
          sendResponse({ success: true });
          break;
          
        case 'queryAI':
          // AI assistant query (to be implemented)
          sendResponse({ 
            success: true, 
            response: 'AI assistant feature coming soon!' 
          });
          break;
          
        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ success: false, error: error.message });
    }
  })();
  
  return true; // Keep message channel open for async response
});

// Tab activation tracking
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);
  console.log('Tab activated:', tab.url);
});

// Tab update tracking
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.active) {
    console.log('Tab loaded:', tab.url);
  }
});

console.log('ViewerValue Service Worker initialized');

