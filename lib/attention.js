// ViewerValue Attention Manager
// Tracks user attention on supported platforms

export class AttentionManager {
  constructor() {
    this.supportedPlatforms = [
      { domain: 'youtube.com', name: 'YouTube' },
      { domain: 'facebook.com', name: 'Facebook' },
      { domain: 'instagram.com', name: 'Instagram' },
      { domain: 'tiktok.com', name: 'TikTok' },
      { domain: 'twitter.com', name: 'Twitter' },
      { domain: 'x.com', name: 'X (Twitter)' }
    ];
  }

  // Check if URL is on a supported platform
  isSupportedPlatform(url) {
    if (!url) return false;
    
    return this.supportedPlatforms.some(platform => 
      url.includes(platform.domain)
    );
  }

  // Get platform name from URL
  getPlatformName(url) {
    if (!url) return null;
    
    const platform = this.supportedPlatforms.find(p => url.includes(p.domain));
    return platform ? platform.name : null;
  }

  // Start tracking session
  async startTracking(url) {
    try {
      const platformName = this.getPlatformName(url);
      
      if (!platformName) {
        return;
      }
      
      await chrome.storage.local.set({
        currentSession: {
          platform: platformName,
          url: url,
          startTime: Date.now(),
          active: true
        }
      });
      
      console.log(`Started tracking on ${platformName}`);
    } catch (error) {
      console.error('Failed to start tracking:', error);
    }
  }

  // Stop tracking session
  async stopTracking() {
    try {
      const { currentSession } = await chrome.storage.local.get(['currentSession']);
      
      if (!currentSession || !currentSession.active) {
        return;
      }
      
      const duration = Date.now() - currentSession.startTime;
      const minutes = Math.floor(duration / 60000);
      
      // Save session to history
      await this.saveSession({
        platform: currentSession.platform,
        url: currentSession.url,
        startTime: currentSession.startTime,
        endTime: Date.now(),
        duration: duration,
        vvtEarned: minutes
      });
      
      // Clear current session
      await chrome.storage.local.set({
        currentSession: {
          active: false
        }
      });
      
      console.log(`Stopped tracking. Duration: ${minutes} minutes`);
    } catch (error) {
      console.error('Failed to stop tracking:', error);
    }
  }

  // Save session to history
  async saveSession(session) {
    try {
      const { sessionHistory } = await chrome.storage.local.get(['sessionHistory']);
      
      const history = sessionHistory || [];
      history.push(session);
      
      // Keep only last 100 sessions
      if (history.length > 100) {
        history.shift();
      }
      
      await chrome.storage.local.set({ sessionHistory: history });
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  }

  // Get session history
  async getHistory(limit = 10) {
    try {
      const { sessionHistory } = await chrome.storage.local.get(['sessionHistory']);
      
      if (!sessionHistory || sessionHistory.length === 0) {
        return [];
      }
      
      return sessionHistory.slice(-limit).reverse();
    } catch (error) {
      console.error('Failed to get history:', error);
      return [];
    }
  }

  // Get current session
  async getCurrentSession() {
    try {
      const { currentSession } = await chrome.storage.local.get(['currentSession']);
      return currentSession || null;
    } catch (error) {
      console.error('Failed to get current session:', error);
      return null;
    }
  }

  // Get platform statistics
  async getPlatformStats() {
    try {
      const { sessionHistory } = await chrome.storage.local.get(['sessionHistory']);
      
      if (!sessionHistory || sessionHistory.length === 0) {
        return {};
      }
      
      const stats = {};
      
      for (const session of sessionHistory) {
        if (!stats[session.platform]) {
          stats[session.platform] = {
            totalMinutes: 0,
            totalVVT: 0,
            sessions: 0
          };
        }
        
        const minutes = Math.floor(session.duration / 60000);
        stats[session.platform].totalMinutes += minutes;
        stats[session.platform].totalVVT += session.vvtEarned;
        stats[session.platform].sessions += 1;
      }
      
      return stats;
    } catch (error) {
      console.error('Failed to get platform stats:', error);
      return {};
    }
  }

  // Get daily earnings
  async getDailyEarnings() {
    try {
      const { sessionHistory } = await chrome.storage.local.get(['sessionHistory']);
      
      if (!sessionHistory || sessionHistory.length === 0) {
        return 0;
      }
      
      const today = new Date().toDateString();
      let dailyTotal = 0;
      
      for (const session of sessionHistory) {
        const sessionDate = new Date(session.startTime).toDateString();
        if (sessionDate === today) {
          dailyTotal += session.vvtEarned;
        }
      }
      
      return dailyTotal;
    } catch (error) {
      console.error('Failed to get daily earnings:', error);
      return 0;
    }
  }
}

