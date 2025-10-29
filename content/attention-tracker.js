// ViewerValue Content Script - Attention Tracker
// Injected into supported platforms to track user attention

(function() {
  'use strict';
  
  // Configuration
  const HEARTBEAT_INTERVAL = 30000; // 30 seconds
  const IDLE_THRESHOLD = 60000; // 1 minute
  
  // State
  let isTracking = false;
  let lastActivity = Date.now();
  let heartbeatTimer = null;
  let platform = null;
  
  // Initialize
  function init() {
    platform = detectPlatform();
    
    if (!platform) {
      console.log('ViewerValue: Not on a supported platform');
      return;
    }
    
    console.log(`ViewerValue: Tracking enabled on ${platform}`);
    
    // Start tracking
    startTracking();
    
    // Listen for user activity
    setupActivityListeners();
    
    // Send heartbeat periodically
    startHeartbeat();
  }
  
  // Detect which platform we're on
  function detectPlatform() {
    const url = window.location.href;
    
    if (url.includes('youtube.com')) return 'YouTube';
    if (url.includes('facebook.com')) return 'Facebook';
    if (url.includes('instagram.com')) return 'Instagram';
    if (url.includes('tiktok.com')) return 'TikTok';
    if (url.includes('twitter.com') || url.includes('x.com')) return 'Twitter';
    
    return null;
  }
  
  // Start tracking
  function startTracking() {
    if (isTracking) return;
    
    isTracking = true;
    lastActivity = Date.now();
    
    // Notify background script
    chrome.runtime.sendMessage({
      action: 'trackingStarted',
      platform: platform,
      url: window.location.href,
      timestamp: Date.now()
    });
  }
  
  // Stop tracking
  function stopTracking() {
    if (!isTracking) return;
    
    isTracking = false;
    
    // Notify background script
    chrome.runtime.sendMessage({
      action: 'trackingStopped',
      platform: platform,
      timestamp: Date.now()
    });
    
    // Stop heartbeat
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }
  
  // Setup activity listeners
  function setupActivityListeners() {
    // Mouse movement
    document.addEventListener('mousemove', onActivity, { passive: true });
    
    // Mouse clicks
    document.addEventListener('click', onActivity, { passive: true });
    
    // Keyboard input
    document.addEventListener('keypress', onActivity, { passive: true });
    
    // Scrolling
    document.addEventListener('scroll', onActivity, { passive: true });
    
    // Touch events (mobile)
    document.addEventListener('touchstart', onActivity, { passive: true });
    document.addEventListener('touchmove', onActivity, { passive: true });
    
    // Video play events (YouTube, etc.)
    document.addEventListener('play', onActivity, true);
    
    // Page visibility
    document.addEventListener('visibilitychange', onVisibilityChange);
    
    // Page unload
    window.addEventListener('beforeunload', stopTracking);
  }
  
  // Handle user activity
  function onActivity() {
    lastActivity = Date.now();
    
    // Resume tracking if was idle
    if (!isTracking) {
      startTracking();
    }
  }
  
  // Handle visibility change
  function onVisibilityChange() {
    if (document.hidden) {
      stopTracking();
    } else {
      startTracking();
    }
  }
  
  // Start heartbeat
  function startHeartbeat() {
    if (heartbeatTimer) return;
    
    heartbeatTimer = setInterval(() => {
      checkActivity();
    }, HEARTBEAT_INTERVAL);
  }
  
  // Check if user is still active
  function checkActivity() {
    const now = Date.now();
    const timeSinceActivity = now - lastActivity;
    
    // If idle for too long, stop tracking
    if (timeSinceActivity > IDLE_THRESHOLD) {
      console.log('ViewerValue: User idle, stopping tracking');
      stopTracking();
      return;
    }
    
    // If page is hidden, stop tracking
    if (document.hidden) {
      stopTracking();
      return;
    }
    
    // Send heartbeat to background script
    if (isTracking) {
      chrome.runtime.sendMessage({
        action: 'heartbeat',
        platform: platform,
        timestamp: now,
        active: true
      });
    }
  }
  
  // Platform-specific tracking
  
  // YouTube: Track video watch time
  if (platform === 'YouTube') {
    // Find video player
    const checkForVideo = setInterval(() => {
      const video = document.querySelector('video');
      
      if (video) {
        clearInterval(checkForVideo);
        
        // Track play/pause
        video.addEventListener('play', () => {
          console.log('ViewerValue: YouTube video playing');
          onActivity();
        });
        
        video.addEventListener('pause', () => {
          console.log('ViewerValue: YouTube video paused');
        });
        
        video.addEventListener('ended', () => {
          console.log('ViewerValue: YouTube video ended');
        });
      }
    }, 1000);
  }
  
  // Facebook: Track feed scrolling
  if (platform === 'Facebook') {
    // Track feed engagement
    const feed = document.querySelector('[role="feed"]');
    
    if (feed) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            onActivity();
          }
        });
      }, { threshold: 0.5 });
      
      // Observe feed items
      const observeFeedItems = () => {
        const items = feed.querySelectorAll('[data-pagelet^="FeedUnit"]');
        items.forEach(item => observer.observe(item));
      };
      
      observeFeedItems();
      
      // Re-observe when new items are added
      const feedObserver = new MutationObserver(observeFeedItems);
      feedObserver.observe(feed, { childList: true, subtree: true });
    }
  }
  
  // Instagram: Track story/post viewing
  if (platform === 'Instagram') {
    // Track story views
    document.addEventListener('click', (e) => {
      if (e.target.closest('[role="button"]')) {
        onActivity();
      }
    });
  }
  
  // TikTok: Track video views
  if (platform === 'TikTok') {
    // Find video container
    const checkForVideo = setInterval(() => {
      const video = document.querySelector('video');
      
      if (video) {
        clearInterval(checkForVideo);
        
        video.addEventListener('play', () => {
          console.log('ViewerValue: TikTok video playing');
          onActivity();
        });
      }
    }, 1000);
  }
  
  // Twitter/X: Track timeline scrolling
  if (platform === 'Twitter') {
    // Track timeline engagement
    const timeline = document.querySelector('[data-testid="primaryColumn"]');
    
    if (timeline) {
      timeline.addEventListener('scroll', onActivity, { passive: true });
    }
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
  console.log('ViewerValue: Content script loaded');
})();

