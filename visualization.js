/**
 * Visualization Components for OS Concepts
 * Handles canvas rendering and visual effects
 */

class VisualizationEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.animations = [];
        this.isAnimating = false;
        
        this.setupCanvas();
    }

    /**
     * Setup canvas for high DPI displays
     */
    setupCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;
        this.ctx.scale(dpr, dpr);
        
        this.canvas.style.width = rect.width + 'px';
        this.canvas.style.height = rect.height + 'px';
    }

    /**
     * Draw a memory frame with enhanced styling
     */
    drawMemoryFrame(x, y, width, height, page, options = {}) {
        const {
            isActive = false,
            isHighlighted = false,
            isReplaced = false,
            isEmpty = false,
            animationProgress = 1
        } = options;

        // Frame background
        let bgColor = '#f5f5f5';
        if (isEmpty) {
            bgColor = '#e0e0e0';
        } else if (isActive) {
            bgColor = '#e3f2fd';
        } else if (isHighlighted) {
            bgColor = '#fff3e0';
        } else if (isReplaced) {
            bgColor = '#ffebee';
        }

        this.ctx.fillStyle = bgColor;
        this.ctx.fillRect(x, y, width, height);

        // Frame border
        let borderColor = '#2196f3';
        let borderWidth = 2;
        
        if (isActive) {
            borderColor = '#ff9800';
            borderWidth = 3;
        } else if (isHighlighted) {
            borderColor = '#ff5722';
            borderWidth = 3;
        }

        this.ctx.strokeStyle = borderColor;
        this.ctx.lineWidth = borderWidth;
        this.ctx.strokeRect(x, y, width, height);

        // Page content
        if (page !== null && page !== undefined) {
            this.ctx.fillStyle = '#333';
            this.ctx.font = 'bold 18px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            
            // Animate text appearance
            if (animationProgress < 1) {
                this.ctx.globalAlpha = animationProgress;
            }
            
            this.ctx.fillText(
                `Page ${page}`,
                x + width / 2,
                y + height / 2
            );
            
            this.ctx.globalAlpha = 1;
        } else {
            this.ctx.fillStyle = '#999';
            this.ctx.font = '14px Arial';
            this.ctx.fillText('Empty', x + width / 2, y + height / 2);
        }

        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'alphabetic';
    }

    /**
     * Draw page sequence with visual indicators
     */
    drawPageSequence(x, y, sequence, currentStep, pageSize = 30) {
        const spacing = 10;
        
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('Page Reference Sequence:', x, y - 20);

        sequence.forEach((page, index) => {
            const pageX = x + index * (pageSize + spacing);
            const pageY = y;

            let bgColor = '#e0e0e0';
            let textColor = '#333';
            
            if (index < currentStep) {
                bgColor = '#4caf50';
                textColor = '#fff';
            } else if (index === currentStep - 1) {
                bgColor = '#2196f3';
                textColor = '#fff';
            }

            // Draw page
            this.ctx.fillStyle = bgColor;
            this.ctx.fillRect(pageX, pageY, pageSize, pageSize);

            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(pageX, pageY, pageSize, pageSize);

            // Page number
            this.ctx.fillStyle = textColor;
            this.ctx.font = 'bold 12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(
                page.toString(),
                pageX + pageSize / 2,
                pageY + pageSize / 2
            );
        });

        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'alphabetic';
    }

    /**
     * Draw algorithm-specific visualizations
     */
    drawAlgorithmVisualization(algorithm, state) {
        switch (algorithm) {
            case 'fifo':
                this.drawFIFOVisualization(state);
                break;
            case 'lru':
                this.drawLRUVisualization(state);
                break;
            case 'optimal':
                this.drawOptimalVisualization(state);
                break;
            case 'clock':
                this.drawClockVisualization(state);
                break;
        }
    }

    /**
     * Draw FIFO-specific visualization
     */
    drawFIFOVisualization(state) {
        const startX = 50;
        const startY = 400;
        
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('FIFO Queue Order:', startX, startY);

        // Draw queue visualization
        const queueWidth = 40;
        const queueHeight = 30;
        const spacing = 10;

        state.memoryFrames.forEach((page, index) => {
            if (page !== null && page !== undefined) {
                const x = startX + index * (queueWidth + spacing);
                const y = startY + 30;

                this.ctx.fillStyle = '#e3f2fd';
                this.ctx.fillRect(x, y, queueWidth, queueHeight);

                this.ctx.strokeStyle = '#2196f3';
                this.ctx.lineWidth = 2;
                this.ctx.strokeRect(x, y, queueWidth, queueHeight);

                this.ctx.fillStyle = '#333';
                this.ctx.font = 'bold 12px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(
                    page.toString(),
                    x + queueWidth / 2,
                    y + queueHeight / 2 + 4
                );

                // Show insertion order
                this.ctx.fillStyle = '#666';
                this.ctx.font = '10px Arial';
                this.ctx.fillText(
                    `#${index + 1}`,
                    x + queueWidth / 2,
                    y - 5
                );
            }
        });

        this.ctx.textAlign = 'left';
    }

    /**
     * Draw LRU-specific visualization
     */
    drawLRUVisualization(state) {
        const startX = 50;
        const startY = 400;
        
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('LRU Access Times:', startX, startY);

        // Draw access time indicators
        state.memoryFrames.forEach((page, index) => {
            if (page !== null && page !== undefined) {
                const x = startX + index * 100;
                const y = startY + 30;

                // Draw clock icon
                this.ctx.strokeStyle = '#ff9800';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.arc(x + 20, y + 15, 15, 0, 2 * Math.PI);
                this.ctx.stroke();

                // Draw hands
                this.ctx.strokeStyle = '#333';
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.moveTo(x + 20, y + 15);
                this.ctx.lineTo(x + 20, y + 10);
                this.ctx.stroke();

                this.ctx.beginPath();
                this.ctx.moveTo(x + 20, y + 15);
                this.ctx.lineTo(x + 25, y + 15);
                this.ctx.stroke();

                this.ctx.fillStyle = '#333';
                this.ctx.font = 'bold 12px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(
                    `Page ${page}`,
                    x + 20,
                    y + 40
                );
            }
        });

        this.ctx.textAlign = 'left';
    }

    /**
     * Draw Optimal-specific visualization
     */
    drawOptimalVisualization(state) {
        const startX = 50;
        const startY = 400;
        
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('Optimal Future Use:', startX, startY);

        // Draw future use indicators
        state.memoryFrames.forEach((page, index) => {
            if (page !== null && page !== undefined) {
                const x = startX + index * 100;
                const y = startY + 30;

                // Draw crystal ball icon
                this.ctx.fillStyle = '#9c27b0';
                this.ctx.beginPath();
                this.ctx.arc(x + 20, y + 15, 15, 0, 2 * Math.PI);
                this.ctx.fill();

                this.ctx.fillStyle = '#fff';
                this.ctx.font = 'bold 12px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(
                    `Page ${page}`,
                    x + 20,
                    y + 40
                );

                // Show "future" text
                this.ctx.fillStyle = '#666';
                this.ctx.font = '10px Arial';
                this.ctx.fillText('Future', x + 20, y + 55);
            }
        });

        this.ctx.textAlign = 'left';
    }

    /**
     * Draw Clock-specific visualization
     */
    drawClockVisualization(state) {
        const startX = 50;
        const startY = 400;
        
        this.ctx.font = '14px Arial';
        this.ctx.fillStyle = '#333';
        this.ctx.fillText('Clock Algorithm:', startX, startY);

        // Draw clock hand
        const centerX = startX + 200;
        const centerY = startY + 50;
        const radius = 30;

        // Clock face
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        this.ctx.stroke();

        // Clock hand
        this.ctx.strokeStyle = '#f44336';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(centerX, centerY);
        this.ctx.lineTo(centerX, centerY - radius + 5);
        this.ctx.stroke();

        // Draw frames around clock
        state.memoryFrames.forEach((page, index) => {
            if (page !== null && page !== undefined) {
                const angle = (index / state.memoryFrames.length) * 2 * Math.PI;
                const x = centerX + Math.cos(angle) * (radius + 20);
                const y = centerY + Math.sin(angle) * (radius + 20);

                this.ctx.fillStyle = '#e3f2fd';
                this.ctx.fillRect(x - 15, y - 10, 30, 20);

                this.ctx.strokeStyle = '#2196f3';
                this.ctx.lineWidth = 2;
                this.ctx.strokeRect(x - 15, y - 10, 30, 20);

                this.ctx.fillStyle = '#333';
                this.ctx.font = 'bold 10px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(
                    page.toString(),
                    x,
                    y + 3
                );
            }
        });

        this.ctx.textAlign = 'left';
    }

    /**
     * Draw performance metrics
     */
    drawPerformanceMetrics(x, y, stats) {
        this.ctx.font = '16px Arial';
        this.ctx.fillStyle = '#333';
        
        const metrics = [
            `Page Faults: ${stats.pageFaults}`,
            `Hit Rate: ${stats.hitRate}%`,
            `Algorithm: ${stats.algorithm.toUpperCase()}`
        ];

        metrics.forEach((metric, index) => {
            this.ctx.fillText(metric, x, y + index * 25);
        });
    }

    /**
     * Clear the canvas
     */
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Draw loading animation
     */
    drawLoadingAnimation(x, y) {
        const time = Date.now() * 0.005;
        const radius = 20;
        
        this.ctx.strokeStyle = '#2196f3';
        this.ctx.lineWidth = 4;
        this.ctx.lineCap = 'round';
        
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * 2 * Math.PI + time;
            const alpha = (Math.sin(angle) + 1) / 2;
            
            this.ctx.globalAlpha = alpha;
            this.ctx.beginPath();
            this.ctx.arc(
                x + Math.cos(angle) * radius,
                y + Math.sin(angle) * radius,
                3,
                0,
                2 * Math.PI
            );
            this.ctx.fill();
        }
        
        this.ctx.globalAlpha = 1;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VisualizationEngine;
}

