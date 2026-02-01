/**
 * SAM Audio Extension - Main JavaScript
 * Handles UI interactions and communication with Python server
 */

// Initialize CSInterface
const csInterface = new CSInterface.CSInterface();

// Server configuration
const SERVER_URL = 'http://localhost:8888';
const HEALTH_CHECK_INTERVAL = 5000; // 5 seconds

// State management
let serverConnected = false;
let processingResults = null;
let healthCheckTimer = null;

// DOM Elements
let elements = {};

/**
 * Initialize extension on load
 */
window.addEventListener('DOMContentLoaded', () => {
    console.log('SAM Audio Extension loaded');

    // Cache DOM elements
    cacheElements();

    // Set up event listeners
    setupEventListeners();

    // Start server health check
    startHealthCheck();

    // Initial server check
    checkServerHealth();
});

/**
 * Cache all DOM elements
 */
function cacheElements() {
    elements = {
        // Server status
        serverStatus: document.getElementById('serverStatus'),
        serverStatusText: document.getElementById('serverStatusText'),

        // Input controls
        promptInput: document.getElementById('promptInput'),
        processBtn: document.getElementById('processBtn'),
        processBtnText: document.getElementById('processBtnText'),

        // Status display
        statusDisplay: document.getElementById('statusDisplay'),
        statusText: document.getElementById('statusText'),
        progressBar: document.getElementById('progressBar'),
        progressFill: document.getElementById('progressFill'),

        // Results section
        resultsSection: document.getElementById('resultsSection'),
        isolatedLabel: document.getElementById('isolatedLabel'),
        isolatedCheckbox: document.getElementById('isolatedCheckbox'),
        residualCheckbox: document.getElementById('residualCheckbox'),

        previewIsolatedBtn: document.getElementById('previewIsolatedBtn'),
        stopIsolatedBtn: document.getElementById('stopIsolatedBtn'),
        previewResidualBtn: document.getElementById('previewResidualBtn'),
        stopResidualBtn: document.getElementById('stopResidualBtn'),

        importBtn: document.getElementById('importBtn'),

        // Error display
        errorDisplay: document.getElementById('errorDisplay'),
        errorText: document.getElementById('errorText')
    };
}

/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // Process button
    elements.processBtn.addEventListener('click', handleProcessAudio);

    // Preview buttons
    elements.previewIsolatedBtn.addEventListener('click', () => handlePreview('isolated'));
    elements.stopIsolatedBtn.addEventListener('click', () => handleStopPreview('isolated'));
    elements.previewResidualBtn.addEventListener('click', () => handlePreview('residual'));
    elements.stopResidualBtn.addEventListener('click', () => handleStopPreview('residual'));

    // Import button
    elements.importBtn.addEventListener('click', handleImportToTimeline);

    // Enter key on prompt input
    elements.promptInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleProcessAudio();
        }
    });
}

/**
 * Start periodic health check
 */
function startHealthCheck() {
    healthCheckTimer = setInterval(checkServerHealth, HEALTH_CHECK_INTERVAL);
}

/**
 * Check server health
 */
async function checkServerHealth() {
    try {
        const response = await fetch(`${SERVER_URL}/health`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        if (response.ok) {
            const data = await response.json();
            updateServerStatus(true, data);
        } else {
            updateServerStatus(false);
        }
    } catch (error) {
        updateServerStatus(false);
    }
}

/**
 * Update server status indicator
 */
function updateServerStatus(connected, data = null) {
    serverConnected = connected;

    if (connected && data) {
        elements.serverStatus.className = 'status-indicator connected';
        elements.serverStatusText.textContent = `Connected (${data.device})`;
    } else {
        elements.serverStatus.className = 'status-indicator disconnected';
        elements.serverStatusText.textContent = 'Disconnected';
    }

    // Enable/disable process button
    elements.processBtn.disabled = !connected;
}

/**
 * Show error message
 */
function showError(message) {
    elements.errorText.textContent = message;
    elements.errorDisplay.style.display = 'block';

    setTimeout(() => {
        elements.errorDisplay.style.display = 'none';
    }, 5000);
}

/**
 * Update status message
 */
function updateStatus(message, showProgress = false, progress = 0) {
    elements.statusText.textContent = message;

    if (showProgress) {
        elements.progressBar.style.display = 'block';
        elements.progressFill.style.width = `${progress}%`;
    } else {
        elements.progressBar.style.display = 'none';
    }
}

/**
 * Handle process audio button click
 */
async function handleProcessAudio() {
    const prompt = elements.promptInput.value.trim();

    // Validate inputs
    if (!prompt) {
        showError('Please enter a prompt (e.g., "speech", "guitar")');
        return;
    }

    if (!serverConnected) {
        showError('Server not connected. Please start the Python server.');
        return;
    }

    // Disable UI during processing
    elements.processBtn.disabled = true;
    elements.promptInput.disabled = true;
    elements.resultsSection.style.display = 'none';

    updateStatus('Preparing audio...', true, 10);

    try {
        // Step 1: Export audio from Premiere
        updateStatus('Exporting audio from timeline...', true, 20);

        const exportResult = await new Promise((resolve, reject) => {
            csInterface.evalScript('exportSelectedAudio()', (result) => {
                if (result && result !== 'EvalScript error.') {
                    resolve(JSON.parse(result));
                } else {
                    reject(new Error('Failed to export audio. Please select an audio clip.'));
                }
            });
        });

        if (exportResult.error) {
            throw new Error(exportResult.error);
        }

        // Step 2: Send to Python server
        updateStatus(`Processing: ${prompt}...`, true, 40);

        const response = await fetch(`${SERVER_URL}/isolate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                audio_path: exportResult.audioPath,
                prompt: prompt.toLowerCase(),
                output_dir: exportResult.outputDir
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Processing failed');
        }

        const data = await response.json();

        if (data.status !== 'success') {
            throw new Error(data.error || 'Processing failed');
        }

        // Step 3: Store results and show UI
        updateStatus('Processing complete!', true, 100);
        processingResults = data;

        // Update UI
        elements.isolatedLabel.textContent = `(${prompt})`;
        elements.resultsSection.style.display = 'block';

        setTimeout(() => {
            updateStatus('Ready', false);
        }, 1500);

    } catch (error) {
        console.error('Processing error:', error);
        showError(error.message);
        updateStatus('Ready', false);
    } finally {
        elements.processBtn.disabled = !serverConnected;
        elements.promptInput.disabled = false;
    }
}

/**
 * Handle preview audio
 */
function handlePreview(type) {
    if (!processingResults) return;

    const audioPath = type === 'isolated'
        ? processingResults.target_path
        : processingResults.residual_path;

    // Call ExtendScript to preview audio
    csInterface.evalScript(`previewAudio("${audioPath}")`, (result) => {
        if (result === 'true') {
            // Show stop button, hide preview button
            if (type === 'isolated') {
                elements.previewIsolatedBtn.style.display = 'none';
                elements.stopIsolatedBtn.style.display = 'inline-block';
            } else {
                elements.previewResidualBtn.style.display = 'none';
                elements.stopResidualBtn.style.display = 'inline-block';
            }
        }
    });
}

/**
 * Handle stop preview
 */
function handleStopPreview(type) {
    csInterface.evalScript('stopPreview()', (result) => {
        // Show preview button, hide stop button
        if (type === 'isolated') {
            elements.previewIsolatedBtn.style.display = 'inline-block';
            elements.stopIsolatedBtn.style.display = 'none';
        } else {
            elements.previewResidualBtn.style.display = 'inline-block';
            elements.stopResidualBtn.style.display = 'none';
        }
    });
}

/**
 * Handle import to timeline
 */
async function handleImportToTimeline() {
    if (!processingResults) return;

    const importIsolated = elements.isolatedCheckbox.checked;
    const importResidual = elements.residualCheckbox.checked;

    if (!importIsolated && !importResidual) {
        showError('Please select at least one track to import');
        return;
    }

    elements.importBtn.disabled = true;
    updateStatus('Importing to timeline...', false);

    try {
        const importData = {
            targetPath: importIsolated ? processingResults.target_path : null,
            residualPath: importResidual ? processingResults.residual_path : null
        };

        const result = await new Promise((resolve, reject) => {
            csInterface.evalScript(
                `importProcessedAudio('${JSON.stringify(importData)}')`,
                (result) => {
                    if (result && result !== 'EvalScript error.') {
                        resolve(JSON.parse(result));
                    } else {
                        reject(new Error('Failed to import audio'));
                    }
                }
            );
        });

        if (result.success) {
            updateStatus('Import complete!', false);

            setTimeout(() => {
                // Reset UI
                elements.resultsSection.style.display = 'none';
                elements.promptInput.value = '';
                processingResults = null;
                updateStatus('Ready', false);
            }, 1500);
        } else {
            throw new Error(result.error || 'Import failed');
        }

    } catch (error) {
        console.error('Import error:', error);
        showError(error.message);
    } finally {
        elements.importBtn.disabled = false;
    }
}

/**
 * Cleanup on unload
 */
window.addEventListener('beforeunload', () => {
    if (healthCheckTimer) {
        clearInterval(healthCheckTimer);
    }
});
