/**
 * Page Replacement Algorithms Implementation
 * Supports FIFO, LRU, Optimal, and Clock algorithms
 */

class PageReplacementAlgorithm {
    constructor() {
        this.memoryFrames = [];
        this.pageSequence = [];
        this.algorithm = 'fifo';
        this.pageFaults = 0;
        this.executionTrace = [];
        this.currentStep = 0;
    }

    /**
     * Initialize the algorithm with parameters
     */
    initialize(frames, sequence, algorithm) {
        this.memoryFrames = new Array(frames).fill(null);
        this.pageSequence = sequence;
        this.algorithm = algorithm;
        this.pageFaults = 0;
        this.executionTrace = [];
        this.currentStep = 0;
        
        // Initialize algorithm-specific tracking data
        this.fifoQueue = [];
        this.accessTimes = new Map();
        this.referenceBits = new Map();
        this.clockPointer = 0;
    }

    /**
     * Execute the page replacement algorithm
     */
    execute() {
        this.executionTrace = [];
        
        for (let i = 0; i < this.pageSequence.length; i++) {
            const page = this.pageSequence[i];
            const step = {
                step: i + 1,
                requestedPage: page,
                memoryState: [...this.memoryFrames],
                pageFault: false,
                replacedPage: null,
                algorithm: this.algorithm
            };

            if (!this.isPageInMemory(page)) {
                step.pageFault = true;
                this.pageFaults++;
                
                if (this.hasEmptyFrame()) {
                    this.insertPage(page);
                } else {
                    const replacedPage = this.selectPageToReplace(i);
                    step.replacedPage = replacedPage;
                    this.replacePage(replacedPage, page);
                }
            } else {
                // Update access information for LRU and Clock algorithms
                this.updateAccessInfo(page, i);
            }

            step.memoryState = [...this.memoryFrames];
            this.executionTrace.push(step);
        }
    }

    /**
     * Check if page is currently in memory
     */
    isPageInMemory(page) {
        return this.memoryFrames.includes(page);
    }

    /**
     * Check if there's an empty frame available
     */
    hasEmptyFrame() {
        return this.memoryFrames.includes(null);
    }

    /**
     * Insert page into the first available empty frame
     */
    insertPage(page) {
        const emptyIndex = this.memoryFrames.findIndex(frame => frame === null);
        if (emptyIndex !== -1) {
            this.memoryFrames[emptyIndex] = page;
            
            // Update tracking data structures
            if (this.algorithm === 'fifo') {
                if (!this.fifoQueue) this.fifoQueue = [];
                this.fifoQueue.push(page);
            }
            
            if (this.algorithm === 'lru') {
                if (!this.accessTimes) this.accessTimes = new Map();
                this.accessTimes.set(page, this.executionTrace.length);
            }
            
            if (this.algorithm === 'clock') {
                if (!this.referenceBits) this.referenceBits = new Map();
                this.referenceBits.set(page, true);
            }
        }
    }

    /**
     * Select page to replace based on algorithm
     */
    selectPageToReplace(currentIndex) {
        switch (this.algorithm) {
            case 'fifo':
                return this.fifoSelect();
            case 'lru':
                return this.lruSelect();
            case 'optimal':
                return this.optimalSelect(currentIndex);
            case 'clock':
                return this.clockSelect();
            default:
                return this.memoryFrames[0];
        }
    }

    /**
     * FIFO: Replace the page that was loaded first
     */
    fifoSelect() {
        // Track insertion order for FIFO
        if (!this.fifoQueue) {
            this.fifoQueue = [];
        }
        
        // Find the oldest page in memory that's still in the queue
        for (const page of this.fifoQueue) {
            if (this.memoryFrames.includes(page)) {
                return page;
            }
        }
        
        // If no page found in queue, return first non-null page
        for (const page of this.memoryFrames) {
            if (page !== null) {
                return page;
            }
        }
        
        // Fallback to first page
        return this.memoryFrames[0];
    }

    /**
     * LRU: Replace the least recently used page
     */
    lruSelect() {
        // Track access times for LRU
        if (!this.accessTimes) {
            this.accessTimes = new Map();
        }
        
        let oldestTime = Infinity;
        let lruPage = null;
        
        for (const page of this.memoryFrames) {
            if (page !== null) {
                const accessTime = this.accessTimes.get(page) || -1;
                if (accessTime < oldestTime) {
                    oldestTime = accessTime;
                    lruPage = page;
                }
            }
        }
        
        return lruPage || this.memoryFrames[0];
    }

    /**
     * Optimal: Replace the page that will be used furthest in the future
     */
    optimalSelect(currentIndex) {
        let furthestUse = -1;
        let pageToReplace = null;

        for (const page of this.memoryFrames) {
            if (page !== null) {
                const nextUse = this.findNextUse(page, currentIndex);
                if (nextUse === -1) {
                    // Page won't be used again, replace it immediately
                    return page;
                }
                if (nextUse > furthestUse) {
                    furthestUse = nextUse;
                    pageToReplace = page;
                }
            }
        }

        return pageToReplace || this.memoryFrames.find(p => p !== null) || this.memoryFrames[0];
    }

    /**
     * Find the next use of a page in the sequence
     */
    findNextUse(page, currentIndex) {
        for (let i = currentIndex + 1; i < this.pageSequence.length; i++) {
            if (this.pageSequence[i] === page) {
                return i;
            }
        }
        return -1;
    }

    /**
     * Clock: Replace using clock algorithm
     */
    clockSelect() {
        if (!this.referenceBits) {
            this.referenceBits = new Map();
        }
        
        // Clock algorithm: find first page with reference bit = 0
        let attempts = 0;
        while (attempts < this.memoryFrames.length * 2) {
            const currentPage = this.memoryFrames[this.clockPointer];
            
            if (currentPage && !this.referenceBits.get(currentPage)) {
                // Found a page with reference bit = 0, replace it
                return currentPage;
            } else if (currentPage) {
                // Set reference bit to 0 and move clock hand
                this.referenceBits.set(currentPage, false);
            }
            
            // Move clock hand
            this.clockPointer = (this.clockPointer + 1) % this.memoryFrames.length;
            attempts++;
        }
        
        // Fallback: replace first page
        return this.memoryFrames[0];
    }

    /**
     * Replace a specific page with a new page
     */
    replacePage(oldPage, newPage) {
        const index = this.memoryFrames.findIndex(page => page === oldPage);
        if (index !== -1) {
            this.memoryFrames[index] = newPage;
            
            // Update tracking data structures
            if (this.algorithm === 'fifo') {
                if (!this.fifoQueue) this.fifoQueue = [];
                // Remove old page from queue and add new page
                const oldIndex = this.fifoQueue.indexOf(oldPage);
                if (oldIndex !== -1) {
                    this.fifoQueue.splice(oldIndex, 1);
                }
                this.fifoQueue.push(newPage);
            }
            
            if (this.algorithm === 'lru') {
                if (!this.accessTimes) this.accessTimes = new Map();
                this.accessTimes.delete(oldPage);
                this.accessTimes.set(newPage, this.executionTrace.length);
            }
            
            if (this.algorithm === 'clock') {
                if (!this.referenceBits) this.referenceBits = new Map();
                this.referenceBits.delete(oldPage);
                this.referenceBits.set(newPage, true);
            }
        }
    }

    /**
     * Update access information for LRU and Clock algorithms
     */
    updateAccessInfo(page, stepIndex) {
        if (this.algorithm === 'lru') {
            if (!this.accessTimes) this.accessTimes = new Map();
            this.accessTimes.set(page, stepIndex);
        }
        
        if (this.algorithm === 'clock') {
            if (!this.referenceBits) this.referenceBits = new Map();
            this.referenceBits.set(page, true);
        }
    }

    /**
     * Get execution statistics
     */
    getStatistics() {
        const totalRequests = this.pageSequence.length;
        const hitRate = ((totalRequests - this.pageFaults) / totalRequests * 100).toFixed(1);
        
        return {
            pageFaults: this.pageFaults,
            hitRate: hitRate,
            totalRequests: totalRequests,
            algorithm: this.algorithm
        };
    }

    /**
     * Get the current state for visualization
     */
    getCurrentState(stepIndex = null) {
        const step = stepIndex !== null ? this.executionTrace[stepIndex] : null;
        
        return {
            memoryFrames: step ? step.memoryState : this.memoryFrames,
            currentStep: stepIndex !== null ? stepIndex + 1 : this.currentStep,
            totalSteps: this.pageSequence.length,
            requestedPage: step ? step.requestedPage : null,
            pageFault: step ? step.pageFault : false,
            replacedPage: step ? step.replacedPage : null,
            statistics: this.getStatistics()
        };
    }

    /**
     * Step through the algorithm one step at a time
     */
    stepForward() {
        if (this.currentStep < this.executionTrace.length) {
            this.currentStep++;
            return this.getCurrentState(this.currentStep - 1);
        }
        return null;
    }

    /**
     * Step backward through the algorithm
     */
    stepBackward() {
        if (this.currentStep > 0) {
            this.currentStep--;
            return this.getCurrentState(this.currentStep - 1);
        }
        return null;
    }

    /**
     * Reset the algorithm to initial state
     */
    reset() {
        this.currentStep = 0;
        this.pageFaults = 0;
        this.memoryFrames.fill(null);
        return this.getCurrentState();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PageReplacementAlgorithm;
}
