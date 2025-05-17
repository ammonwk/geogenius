/**
 * Rate Limiting Service - Tracks image generation usage and enforces limits
 * 
 * This service implements a sliding window approach to track image generations 
 * over time and enforce the 20 generations per minute limit.
 */

// Interface for generation timestamp entry
interface GenerationEntry {
  timestamp: number; // Timestamp when the generation was made
}

class RateLimitService {
  private static instance: RateLimitService;
  private readonly MAX_GENERATIONS_PER_MINUTE = 20;
  private readonly MINUTE_IN_MS = 60 * 1000;
  private generations: GenerationEntry[] = [];

  // Private constructor to enforce singleton pattern
  private constructor() {}

  // Get singleton instance
  public static getInstance(): RateLimitService {
    if (!RateLimitService.instance) {
      RateLimitService.instance = new RateLimitService();
    }
    return RateLimitService.instance;
  }

  /**
   * Cleans up old generation entries older than one minute
   */
  private cleanupOldEntries(): void {
    const now = Date.now();
    const oneMinuteAgo = now - this.MINUTE_IN_MS;
    this.generations = this.generations.filter(entry => entry.timestamp > oneMinuteAgo);
  }

  /**
   * Gets the number of generations made in the last minute
   */
  public getRecentGenerationsCount(): number {
    this.cleanupOldEntries();
    return this.generations.length;
  }

  /**
   * Gets the number of available generation slots
   */
  public getAvailableGenerations(): number {
    return Math.max(0, this.MAX_GENERATIONS_PER_MINUTE - this.getRecentGenerationsCount());
  }

  /**
   * Checks if the specified number of generations can be made
   * @param count Number of generations to check for
   * @returns Whether the generations can be made
   */
  public canMakeGenerations(count: number): boolean {
    return this.getAvailableGenerations() >= count;
  }

  /**
   * Calculates the wait time in milliseconds until the specified number of generations can be made
   * @param count Number of generations needed
   * @returns Time in milliseconds to wait, or 0 if no wait is needed
   */
  public getWaitTimeMs(count: number): number {
    this.cleanupOldEntries();
    
    // If we already have enough slots, no need to wait
    if (this.canMakeGenerations(count)) {
      return 0;
    }

    // Sort generations by timestamp (oldest first)
    const sortedGenerations = [...this.generations].sort((a, b) => a.timestamp - b.timestamp);
    
    // Calculate how many old entries need to expire to free up enough slots
    const slotsNeeded = count - this.getAvailableGenerations();
    
    if (slotsNeeded <= 0) {
      return 0;
    }

    // Get the timestamp of the entry that needs to expire
    const entryToExpire = sortedGenerations[slotsNeeded - 1];
    
    // Calculate time until that entry expires
    const now = Date.now();
    const expiryTime = entryToExpire.timestamp + this.MINUTE_IN_MS;
    
    return Math.max(0, expiryTime - now);
  }

  /**
   * Records generation usage
   * @param count Number of generations to record
   * @returns true if recorded successfully, false if limit would be exceeded
   */
  public recordGenerations(count: number): boolean {
    if (!this.canMakeGenerations(count)) {
      return false;
    }

    const now = Date.now();
    
    // Add a new entry for each generation
    for (let i = 0; i < count; i++) {
      this.generations.push({ timestamp: now });
    }
    
    return true;
  }

  /**
   * Gets the status of the rate limiting service
   */
  public getStatus(): {
    available: number;
    used: number;
    max: number;
    waitTimeMs: number;
    canGenerate: boolean;
  } {
    const used = this.getRecentGenerationsCount();
    const available = this.getAvailableGenerations();
    
    return {
      available,
      used,
      max: this.MAX_GENERATIONS_PER_MINUTE,
      waitTimeMs: this.getWaitTimeMs(1), // Wait time for a single generation
      canGenerate: available > 0
    };
  }
}

export default RateLimitService;