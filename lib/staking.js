// ViewerValue Staking Manager
// Handles VVT staking and rewards

export class StakingManager {
  constructor() {
    this.STAKING_CONTRACT = '0x...'; // TODO: Deploy staking contract
    
    // Staking tiers (from architecture doc)
    this.tiers = [
      { name: 'Bronze', minAmount: 100, lockDays: 30, apy: 8.5 },
      { name: 'Silver', minAmount: 500, lockDays: 60, apy: 10.5 },
      { name: 'Gold', minAmount: 1000, lockDays: 90, apy: 12.5 },
      { name: 'Platinum', minAmount: 5000, lockDays: 180, apy: 15 },
      { name: 'Diamond', minAmount: 10000, lockDays: 365, apy: 18 }
    ];
  }

  // Get staking tiers
  getTiers() {
    return this.tiers;
  }

  // Get tier for amount
  getTierForAmount(amount) {
    for (let i = this.tiers.length - 1; i >= 0; i--) {
      if (amount >= this.tiers[i].minAmount) {
        return this.tiers[i];
      }
    }
    return null;
  }

  // Calculate rewards
  calculateRewards(amount, lockDays) {
    const tier = this.getTierForAmount(amount);
    
    if (!tier) {
      return 0;
    }
    
    // Annual rewards
    const annualRewards = amount * (tier.apy / 100);
    
    // Pro-rated for lock period
    const dailyRewards = annualRewards / 365;
    const totalRewards = dailyRewards * lockDays;
    
    return totalRewards;
  }

  // Stake VVT
  async stake(amount, lockDays, password) {
    try {
      // Validate amount
      if (amount < 100) {
        throw new Error('Minimum stake is 100 VVT');
      }
      
      // Get tier
      const tier = this.getTierForAmount(amount);
      
      if (!tier) {
        throw new Error('Invalid stake amount');
      }
      
      // Validate lock period
      if (lockDays < tier.lockDays) {
        throw new Error(`Minimum lock period for ${tier.name} tier is ${tier.lockDays} days`);
      }
      
      // Calculate rewards
      const estimatedRewards = this.calculateRewards(amount, lockDays);
      
      // Create stake record
      const stake = {
        id: this.generateStakeId(),
        amount: amount,
        tier: tier.name,
        apy: tier.apy,
        lockDays: lockDays,
        startDate: Date.now(),
        endDate: Date.now() + (lockDays * 24 * 60 * 60 * 1000),
        estimatedRewards: estimatedRewards,
        claimedRewards: 0,
        active: true
      };
      
      // Save stake
      await this.saveStake(stake);
      
      // Update balance (deduct staked amount)
      const { balance } = await chrome.storage.local.get(['balance']);
      balance.vvt -= amount;
      await chrome.storage.local.set({ balance });
      
      console.log('Stake created:', stake);
      
      return stake;
    } catch (error) {
      console.error('Failed to stake:', error);
      throw error;
    }
  }

  // Unstake VVT
  async unstake(stakeId, password) {
    try {
      const { stakes } = await chrome.storage.local.get(['stakes']);
      
      if (!stakes || stakes.length === 0) {
        throw new Error('No stakes found');
      }
      
      const stakeIndex = stakes.findIndex(s => s.id === stakeId);
      
      if (stakeIndex === -1) {
        throw new Error('Stake not found');
      }
      
      const stake = stakes[stakeIndex];
      
      if (!stake.active) {
        throw new Error('Stake is not active');
      }
      
      // Check if lock period has ended
      const now = Date.now();
      const isLocked = now < stake.endDate;
      
      let penalty = 0;
      if (isLocked) {
        // Early unstaking penalty: 10%
        penalty = stake.amount * 0.1;
      }
      
      // Calculate actual rewards
      const daysStaked = Math.floor((now - stake.startDate) / (24 * 60 * 60 * 1000));
      const actualRewards = this.calculateRewards(stake.amount, daysStaked);
      
      // Return amount (minus penalty if early)
      const returnAmount = stake.amount - penalty + actualRewards;
      
      // Update stake
      stake.active = false;
      stake.unstakeDate = now;
      stake.claimedRewards = actualRewards;
      stake.penalty = penalty;
      
      stakes[stakeIndex] = stake;
      await chrome.storage.local.set({ stakes });
      
      // Update balance
      const { balance } = await chrome.storage.local.get(['balance']);
      balance.vvt += returnAmount;
      await chrome.storage.local.set({ balance });
      
      console.log('Stake unstaked:', stake);
      
      return {
        stake,
        returnAmount,
        rewards: actualRewards,
        penalty
      };
    } catch (error) {
      console.error('Failed to unstake:', error);
      throw error;
    }
  }

  // Get user stakes
  async getUserStakes() {
    try {
      const { stakes } = await chrome.storage.local.get(['stakes']);
      return stakes || [];
    } catch (error) {
      console.error('Failed to get stakes:', error);
      return [];
    }
  }

  // Get active stakes
  async getActiveStakes() {
    try {
      const stakes = await this.getUserStakes();
      return stakes.filter(s => s.active);
    } catch (error) {
      console.error('Failed to get active stakes:', error);
      return [];
    }
  }

  // Get total staked amount
  async getTotalStaked() {
    try {
      const stakes = await this.getActiveStakes();
      return stakes.reduce((total, stake) => total + stake.amount, 0);
    } catch (error) {
      console.error('Failed to get total staked:', error);
      return 0;
    }
  }

  // Get total rewards
  async getTotalRewards() {
    try {
      const stakes = await this.getUserStakes();
      return stakes.reduce((total, stake) => total + stake.claimedRewards, 0);
    } catch (error) {
      console.error('Failed to get total rewards:', error);
      return 0;
    }
  }

  // Save stake
  async saveStake(stake) {
    try {
      const { stakes } = await chrome.storage.local.get(['stakes']);
      const stakeList = stakes || [];
      
      stakeList.push(stake);
      
      await chrome.storage.local.set({ stakes: stakeList });
    } catch (error) {
      console.error('Failed to save stake:', error);
      throw error;
    }
  }

  // Generate stake ID
  generateStakeId() {
    return 'stake_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}

