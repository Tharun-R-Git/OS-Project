/**
 * Main Application Controller
 * Coordinates all components and handles user interactions
 */

class OSAnimationApp {
    constructor() {
        this.canvas = document.getElementById('animation-canvas');
        this.algorithm = new PageReplacementAlgorithm();
        this.animationEngine = new AnimationEngine(this.canvas, this.algorithm);
        this.visualization = new VisualizationEngine(this.canvas);
        
        this.currentAlgorithm = 'page-replacement';
        this.isInitialized = false;
        
        this.initializeApp();
    }

    /**
     * Initialize the application
     */
    initializeApp() {
        this.bindParameterEvents();
        this.bindExportEvents();
        this.setupDefaultValues();
        this.loadAlgorithm();
    }


    /**
     * Bind parameter change events
     */
    bindParameterEvents() {
        const memoryFrames = document.getElementById('memory-frames');
        const pageSequence = document.getElementById('page-sequence');
        const replacementAlgorithm = document.getElementById('replacement-algorithm');

        [memoryFrames, pageSequence, replacementAlgorithm].forEach(element => {
            element.addEventListener('change', () => {
                this.loadAlgorithm();
            });
        });

        // Random sequence button
        document.getElementById('random-sequence-btn').addEventListener('click', () => {
            this.generateRandomSequence();
        });

        // Example sequence button
        document.getElementById('example-sequence-btn').addEventListener('click', () => {
            this.loadExampleSequence();
        });
    }

    /**
     * Bind export functionality events
     */
    bindExportEvents() {
        // Screenshot functionality
        document.getElementById('screenshot-btn').addEventListener('click', () => {
            this.takeScreenshot();
        });

        // Export execution trace
        document.getElementById('trace-export-btn').addEventListener('click', () => {
            this.exportExecutionTrace();
        });
    }

    /**
     * Setup default values
     */
    setupDefaultValues() {
        document.getElementById('memory-frames').value = 4;
        document.getElementById('page-sequence').value = '0,1,2,3,0,1,4,0,1,2,3,4';
        document.getElementById('replacement-algorithm').value = 'fifo';
    }

    /**
     * Load and initialize the page replacement algorithm
     */
    loadAlgorithm() {
        this.loadPageReplacement();
    }

    /**
     * Load page replacement algorithm
     */
    loadPageReplacement() {
        try {
            const frames = parseInt(document.getElementById('memory-frames').value);
            const sequenceText = document.getElementById('page-sequence').value;
            const algorithm = document.getElementById('replacement-algorithm').value;

            // Parse page sequence
            const sequence = sequenceText.split(',')
                .map(s => s.trim())
                .filter(s => s !== '')
                .map(s => parseInt(s))
                .filter(n => !isNaN(n) && n >= 0);

            if (sequence.length === 0) {
                throw new Error('Please enter a valid page sequence (e.g., 1,2,3,4,1,2,5)');
            }

            if (frames < 2 || frames > 10) {
                throw new Error('Memory frames must be between 2 and 10');
            }

            if (sequence.length > 50) {
                throw new Error('Page sequence is too long (maximum 50 pages)');
            }

            // Check for reasonable page numbers
            const maxPage = Math.max(...sequence);
            if (maxPage > 20) {
                throw new Error('Page numbers should be reasonable (maximum 20)');
            }

            // Initialize the algorithm
            this.algorithm.initialize(frames, sequence, algorithm);
            this.algorithm.execute();
            
            // Initialize animation engine
            this.animationEngine.initialize(frames, sequence, algorithm);
            
            this.isInitialized = true;
            this.showSuccessMessage(`Algorithm loaded successfully! ${sequence.length} pages, ${frames} frames`);
            
        } catch (error) {
            this.showErrorMessage(error.message);
            console.error('Algorithm loading error:', error);
        }
    }

    /**
     * Take a screenshot of the current canvas
     */
    takeScreenshot() {
        if (!this.isInitialized) {
            this.showErrorMessage('Please load an algorithm first');
            return;
        }

        try {
            // Create a temporary canvas for high-quality screenshot
            const tempCanvas = document.createElement('canvas');
            const tempCtx = tempCanvas.getContext('2d');
            
            // Set high resolution
            tempCanvas.width = this.canvas.width;
            tempCanvas.height = this.canvas.height;
            
            // Copy current canvas content
            tempCtx.drawImage(this.canvas, 0, 0);
            
            // Convert to blob and download
            tempCanvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `os-animation-${Date.now()}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                
                this.showSuccessMessage('Screenshot saved successfully!');
            }, 'image/png');
            
        } catch (error) {
            this.showErrorMessage('Failed to take screenshot: ' + error.message);
        }
    }

    /**
     * Export execution trace as JSON
     */
    exportExecutionTrace() {
        if (!this.isInitialized) {
            this.showErrorMessage('Please load an algorithm first');
            return;
        }

        try {
            const trace = {
                algorithm: this.algorithm.algorithm,
                parameters: {
                    memoryFrames: this.algorithm.memoryFrames.length,
                    pageSequence: this.algorithm.pageSequence,
                    algorithm: this.algorithm.algorithm
                },
                executionTrace: this.algorithm.executionTrace,
                statistics: this.algorithm.getStatistics(),
                timestamp: new Date().toISOString()
            };

            const dataStr = JSON.stringify(trace, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            const url = URL.createObjectURL(dataBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `execution-trace-${this.algorithm.algorithm}-${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showSuccessMessage('Execution trace exported successfully!');
            
        } catch (error) {
            this.showErrorMessage('Failed to export trace: ' + error.message);
        }
    }

    /**
     * Show success message
     */
    showSuccessMessage(message) {
        this.showMessage(message, 'success');
    }

    /**
     * Show error message
     */
    showErrorMessage(message) {
        this.showMessage(message, 'error');
    }

    /**
     * Show a message to the user
     */
    showMessage(message, type) {
        // Remove existing messages
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());

        // Create new message
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.textContent = message;
        
        // Style the message
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
            max-width: 300px;
            word-wrap: break-word;
        `;

        if (type === 'success') {
            messageDiv.style.backgroundColor = '#4caf50';
        } else if (type === 'error') {
            messageDiv.style.backgroundColor = '#f44336';
        }

        // Add animation keyframes
        if (!document.querySelector('#message-styles')) {
            const style = document.createElement('style');
            style.id = 'message-styles';
            style.textContent = `
                @keyframes slideIn {
                    from {
                        transform: translateX(100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(messageDiv);

        // Auto-remove after 3 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.animation = 'slideIn 0.3s ease-out reverse';
                setTimeout(() => {
                    if (messageDiv.parentNode) {
                        messageDiv.remove();
                    }
                }, 300);
            }
        }, 3000);
    }

    /**
     * Get current application state
     */
    getState() {
        return {
            currentAlgorithm: this.currentAlgorithm,
            isInitialized: this.isInitialized,
            algorithmState: this.algorithm.getCurrentState(),
            animationState: {
                isPlaying: this.animationEngine.isPlaying,
                isPaused: this.animationEngine.isPaused,
                currentStep: this.animationEngine.currentStep,
                speed: this.animationEngine.animationSpeed
            }
        };
    }

    /**
     * Generate random page sequence
     */
    generateRandomSequence() {
        const length = Math.floor(Math.random() * 8) + 8; // 8-15 pages
        const maxPage = Math.floor(Math.random() * 4) + 4; // 4-7 different pages
        const sequence = [];
        
        for (let i = 0; i < length; i++) {
            sequence.push(Math.floor(Math.random() * maxPage) + 1);
        }
        
        document.getElementById('page-sequence').value = sequence.join(',');
        this.loadAlgorithm();
        this.showSuccessMessage('Random sequence generated!');
    }

    /**
     * Load example sequence
     */
    loadExampleSequence() {
        const examples = [
            '1,2,3,4,1,2,5,1,2,3,4,5',
            '7,0,1,2,0,3,0,4,2,3,0,3,2,1,2,0,1,7,0,1',
            '0,1,2,3,4,0,1,2,3,4',
            '1,1,1,2,2,2,3,3,3,4,4,4',
            '0,1,2,0,1,3,0,1,2,3',
            '1,2,3,1,4,2,5,1,2,3,4,5'
        ];
        
        const randomExample = examples[Math.floor(Math.random() * examples.length)];
        document.getElementById('page-sequence').value = randomExample;
        this.loadAlgorithm();
        this.showSuccessMessage('Example sequence loaded!');
    }

    /**
     * Reset the application
     */
    reset() {
        this.animationEngine.reset();
        this.isInitialized = false;
        this.setupDefaultValues();
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.osApp = new OSAnimationApp();
});

// Add some utility functions for global access
window.OSAnimationUtils = {
    /**
     * Generate random page sequence
     */
    generateRandomSequence(length = 12, maxPage = 5) {
        const sequence = [];
        for (let i = 0; i < length; i++) {
            sequence.push(Math.floor(Math.random() * maxPage) + 1);
        }
        return sequence.join(',');
    },

    /**
     * Validate page sequence input
     */
    validatePageSequence(input) {
        const sequence = input.split(',')
            .map(s => s.trim())
            .filter(s => s !== '')
            .map(s => parseInt(s))
            .filter(n => !isNaN(n));
        
        return {
            isValid: sequence.length > 0,
            sequence: sequence,
            error: sequence.length === 0 ? 'Please enter a valid page sequence' : null
        };
    },

    /**
     * Get algorithm description
     */
    getAlgorithmDescription(algorithm) {
        const descriptions = {
            'fifo': 'First In First Out: Replaces the page that was loaded first',
            'lru': 'Least Recently Used: Replaces the page that hasn\'t been used for the longest time',
            'optimal': 'Optimal: Replaces the page that will be used furthest in the future (theoretical)',
            'clock': 'Clock Algorithm: Uses a circular buffer with reference bits'
        };
        return descriptions[algorithm] || 'Unknown algorithm';
    }
};

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (!window.osApp || !window.osApp.isInitialized) return;

    // Don't trigger shortcuts when typing in input fields
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    switch (e.key) {
        case ' ':
            e.preventDefault();
            if (window.osApp.animationEngine.isPlaying) {
                window.osApp.animationEngine.pause();
            } else {
                window.osApp.animationEngine.play();
            }
            break;
        case 'ArrowRight':
            e.preventDefault();
            window.osApp.animationEngine.stepForward();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            window.osApp.animationEngine.stepBackward();
            break;
        case 'r':
        case 'R':
            e.preventDefault();
            window.osApp.animationEngine.reset();
            break;
        case 's':
        case 'S':
            e.preventDefault();
            window.osApp.takeScreenshot();
            break;
        case 'e':
        case 'E':
            e.preventDefault();
            window.osApp.exportExecutionTrace();
            break;
    }
});

// Add help tooltip
document.addEventListener('DOMContentLoaded', () => {
    // Add help text
    const helpDiv = document.createElement('div');
    helpDiv.innerHTML = `
        <div style="position: fixed; bottom: 20px; right: 20px; background: rgba(0,0,0,0.8); color: white; padding: 10px; border-radius: 8px; font-size: 12px; max-width: 200px; z-index: 1000;">
            <strong>Keyboard Shortcuts:</strong><br>
            Space: Play/Pause<br>
            ← →: Step Backward/Forward<br>
            R: Reset<br>
            S: Screenshot<br>
            E: Export Trace
        </div>
    `;
    document.body.appendChild(helpDiv);
    
    // Hide help after 10 seconds
    setTimeout(() => {
        helpDiv.style.opacity = '0';
        setTimeout(() => helpDiv.remove(), 500);
    }, 10000);
});
