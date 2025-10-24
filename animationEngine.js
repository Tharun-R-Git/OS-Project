/**
 * Animation Engine for OS Concepts Visualization
 * Handles play/pause/step controls and timing
 */

class AnimationEngine {
    constructor(canvas, algorithm) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.algorithm = algorithm;
        this.isPlaying = false;
        this.isPaused = false;
        this.animationSpeed = 1.0;
        this.currentStep = 0;
        this.totalSteps = 0;
        this.animationId = null;
        this.stepInterval = 1000; // Base interval in milliseconds
        
        this.setupCanvas();
        this.bindEvents();
    }

    /**
     * Setup canvas dimensions and context
     */
    setupCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width * window.devicePixelRatio;
        this.canvas.height = rect.height * window.devicePixelRatio;
        this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        
        // Set canvas style dimensions
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Play button
        document.getElementById('play-btn').addEventListener('click', () => {
            this.play();
        });

        // Pause button
        document.getElementById('pause-btn').addEventListener('click', () => {
            this.pause();
        });

        // Step forward button
        document.getElementById('step-forward-btn').addEventListener('click', () => {
            this.stepForward();
        });

        // Step backward button
        document.getElementById('step-backward-btn').addEventListener('click', () => {
            this.stepBackward();
        });

        // Reset button
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.reset();
        });

        // Speed control
        const speedSlider = document.getElementById('animation-speed');
        speedSlider.addEventListener('input', (e) => {
            this.setSpeed(parseFloat(e.target.value));
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.setupCanvas();
            this.render();
        });
    }

    /**
     * Start playing the animation
     */
    play() {
        if (this.isPaused) {
            this.isPaused = false;
            this.isPlaying = true;
            this.animate();
        } else if (!this.isPlaying) {
            this.isPlaying = true;
            this.animate();
        }
        
        this.updateControlButtons();
    }

    /**
     * Pause the animation
     */
    pause() {
        this.isPlaying = false;
        this.isPaused = true;
        
        if (this.animationId) {
            clearTimeout(this.animationId);
            this.animationId = null;
        }
        
        this.updateControlButtons();
    }

    /**
     * Step forward one step
     */
    stepForward() {
        this.pause();
        
        const state = this.algorithm.stepForward();
        if (state) {
            this.currentStep = state.currentStep;
            this.render();
            this.updateStatistics(state);
        } else {
            this.isPlaying = false;
            this.isPaused = false;
        }
        
        this.updateControlButtons();
    }

    /**
     * Step backward one step
     */
    stepBackward() {
        this.pause();
        
        const state = this.algorithm.stepBackward();
        if (state) {
            this.currentStep = state.currentStep;
            this.render();
            this.updateStatistics(state);
        }
        
        this.updateControlButtons();
    }

    /**
     * Reset the animation
     */
    reset() {
        this.pause();
        this.currentStep = 0;
        
        const state = this.algorithm.reset();
        this.render();
        this.updateStatistics(state);
        this.updateControlButtons();
    }

    /**
     * Set animation speed
     */
    setSpeed(speed) {
        this.animationSpeed = speed;
        document.getElementById('speed-value').textContent = speed.toFixed(1) + 'x';
    }

    /**
     * Main animation loop
     */
    animate() {
        if (!this.isPlaying) return;

        const state = this.algorithm.stepForward();
        if (state) {
            this.currentStep = state.currentStep;
            this.render();
            this.updateStatistics(state);
            
            // Schedule next step
            this.animationId = setTimeout(() => {
                this.animate();
            }, this.stepInterval / this.animationSpeed);
        } else {
            // Animation complete
            this.isPlaying = false;
            this.isPaused = false;
            this.updateControlButtons();
        }
    }

    /**
     * Render the current state on canvas
     */
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        const state = this.algorithm.getCurrentState(this.currentStep - 1);
        if (!state) return;

        // Draw memory frames
        this.drawMemoryFrames(state);
        
        // Draw page sequence
        this.drawPageSequence(state);
        
        // Draw statistics
        this.drawStatistics(state);
        
        // Draw current step indicator
        this.drawStepIndicator(state);
    }

    /**
     * Draw memory frames visualization
     */
    drawMemoryFrames(state) {
        const frameWidth = 120;
        const frameHeight = 80;
        const startX = 50;
        const startY = 50;
        const spacing = 20;

        this.ctx.font = '16px Arial';
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('Memory Frames:', startX, startY - 10);

        state.memoryFrames.forEach((page, index) => {
            const x = startX + index * (frameWidth + spacing);
            const y = startY;

            // Frame background
            this.ctx.fillStyle = (page !== null && page !== undefined) ? '#e3f2fd' : '#f5f5f5';
            this.ctx.fillRect(x, y, frameWidth, frameHeight);

            // Frame border
            this.ctx.strokeStyle = '#2196f3';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(x, y, frameWidth, frameHeight);

            // Page number
            this.ctx.fillStyle = '#333';
            this.ctx.font = 'bold 20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText(
                (page !== null && page !== undefined) ? `Page ${page}` : 'Empty',
                x + frameWidth / 2,
                y + frameHeight / 2 + 7
            );

            // Highlight current page if it's being accessed
            if (state.requestedPage === page && (page !== null && page !== undefined)) {
                this.ctx.fillStyle = 'rgba(255, 193, 7, 0.3)';
                this.ctx.fillRect(x, y, frameWidth, frameHeight);
            }

            // Highlight replaced page
            if (state.replacedPage === page && (page !== null && page !== undefined)) {
                this.ctx.fillStyle = 'rgba(244, 67, 54, 0.3)';
                this.ctx.fillRect(x, y, frameWidth, frameHeight);
            }
        });

        this.ctx.textAlign = 'left';
    }

    /**
     * Draw page sequence visualization
     */
    drawPageSequence(state) {
        const startX = 50;
        const startY = 200;
        const pageSize = 30;
        const spacing = 10;

        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('Page Reference Sequence:', startX, startY - 10);

        this.algorithm.pageSequence.forEach((page, index) => {
            const x = startX + index * (pageSize + spacing);
            const y = startY;

            // Page background
            let bgColor = '#e0e0e0';
            let textColor = '#333';
            
            if (index < this.currentStep) {
                // Check if this was a hit or miss
                const stepTrace = this.algorithm.executionTrace[index];
                if (stepTrace && stepTrace.pageFault) {
                    bgColor = '#f44336'; // Red for MISS
                    textColor = '#fff';
                } else {
                    bgColor = '#4caf50'; // Green for HIT
                    textColor = '#fff';
                }
            } else if (index === this.currentStep - 1) {
                // Current step
                if (state.pageFault) {
                    bgColor = '#f44336'; // Red for MISS
                    textColor = '#fff';
                } else {
                    bgColor = '#4caf50'; // Green for HIT
                    textColor = '#fff';
                }
            }

            this.ctx.fillStyle = bgColor;
            this.ctx.fillRect(x, y, pageSize, pageSize);

            // Page border
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(x, y, pageSize, pageSize);

            // Page number
            this.ctx.fillStyle = textColor;
            this.ctx.font = 'bold 12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(
                page.toString(),
                x + pageSize / 2,
                y + pageSize / 2
            );

            // Add HIT/MISS indicator
            if (index < this.currentStep) {
                const stepTrace = this.algorithm.executionTrace[index];
                if (stepTrace) {
                    this.ctx.fillStyle = stepTrace.pageFault ? '#fff' : '#fff';
                    this.ctx.font = 'bold 8px Arial';
                    this.ctx.fillText(
                        stepTrace.pageFault ? 'MISS' : 'HIT',
                        x + pageSize / 2,
                        y - 5
                    );
                }
            } else if (index === this.currentStep - 1) {
                this.ctx.fillStyle = '#fff';
                this.ctx.font = 'bold 8px Arial';
                this.ctx.fillText(
                    state.pageFault ? 'MISS' : 'HIT',
                    x + pageSize / 2,
                    y - 5
                );
            }
        });

        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'alphabetic';
    }

    /**
     * Draw statistics
     */
    drawStatistics(state) {
        const startX = 50;
        const startY = 280;

        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#333';
        
        const stats = [
            `Page Faults: ${state.statistics.pageFaults}`,
            `Hit Rate: ${state.statistics.hitRate}%`,
            `Algorithm: ${state.statistics.algorithm.toUpperCase()}`
        ];

        stats.forEach((stat, index) => {
            this.ctx.fillText(stat, startX, startY + index * 20);
        });
    }

    /**
     * Draw step indicator
     */
    drawStepIndicator(state) {
        const startX = 50;
        const startY = 350;

        this.ctx.font = '16px Arial';
        this.ctx.fillStyle = '#333';
        this.ctx.fillText(
            `Step: ${state.currentStep} / ${state.totalSteps}`,
            startX,
            startY
        );

        if (state.requestedPage) {
            this.ctx.fillText(
                `Requesting: Page ${state.requestedPage}`,
                startX,
                startY + 25
            );
        }

        if (state.pageFault) {
            this.ctx.fillStyle = '#f44336';
            this.ctx.fillText('PAGE FAULT!', startX, startY + 50);
        }

        // Draw legend
        const legendX = 400;
        const legendY = startY;
        
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('Legend:', legendX, legendY);
        
        // HIT indicator
        this.ctx.fillStyle = '#4caf50';
        this.ctx.fillRect(legendX, legendY + 15, 15, 15);
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('HIT', legendX + 20, legendY + 25);
        
        // MISS indicator
        this.ctx.fillStyle = '#f44336';
        this.ctx.fillRect(legendX, legendY + 35, 15, 15);
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('MISS', legendX + 20, legendY + 45);
    }

    /**
     * Update control button states
     */
    updateControlButtons() {
        const playBtn = document.getElementById('play-btn');
        const pauseBtn = document.getElementById('pause-btn');
        const stepForwardBtn = document.getElementById('step-forward-btn');
        const stepBackwardBtn = document.getElementById('step-backward-btn');

        // Update button states
        playBtn.disabled = this.isPlaying;
        pauseBtn.disabled = !this.isPlaying;
        stepForwardBtn.disabled = this.currentStep >= this.totalSteps;
        stepBackwardBtn.disabled = this.currentStep <= 0;
    }

    /**
     * Update statistics display
     */
    updateStatistics(state) {
        document.getElementById('page-faults').textContent = state.statistics.pageFaults;
        document.getElementById('hit-rate').textContent = state.statistics.hitRate + '%';
        document.getElementById('current-step').textContent = state.currentStep;
        document.getElementById('total-steps').textContent = state.totalSteps;
    }

    /**
     * Initialize the animation with algorithm data
     */
    initialize(frames, sequence, algorithm) {
        this.algorithm.initialize(frames, sequence, algorithm);
        this.algorithm.execute();
        this.totalSteps = sequence.length;
        this.currentStep = 0;
        this.render();
        this.updateStatistics(this.algorithm.getCurrentState());
        this.updateControlButtons();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnimationEngine;
}

