// ===== PRINT FUNCTIONALITY =====
document.getElementById('printBtn').addEventListener('click', function() {
    // Save game progress
    savePatternProgress();
    
    // Open print dialog
    window.print();
});

// ===== GAME INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    // Initialize pattern game
    initializePatternGame();
    
    // Setup interactive elements
    setupInteractiveElements();
    
    // Load saved progress
    loadPatternProgress();
    
    // Add keyboard shortcut
    addKeyboardShortcuts();
});

// ===== PATTERN GAME FUNCTIONS =====

function initializePatternGame() {
    // Setup radio buttons
    const radios = document.querySelectorAll('input[type="radio"]');
    radios.forEach(radio => {
        radio.addEventListener('change', function() {
            const label = this.nextElementSibling;
            highlightSelectedOption(label);
            updateProgress();
        });
    });
    
    // Setup drawing areas
    const drawingAreas = document.querySelectorAll('.drawing-box, .recall-box, .creation-grid .grid-cell');
    drawingAreas.forEach(area => {
        area.addEventListener('click', function() {
            this.style.borderColor = '#4caf50';
            this.style.backgroundColor = '#f1f8e9';
            setTimeout(() => {
                this.style.borderColor = '';
                this.style.backgroundColor = '';
            }, 1000);
        });
    });
}

function highlightSelectedOption(label) {
    // Remove highlight from all options in group
    const groupName = label.closest('.answer-options, .object-options') || 
                      label.closest('.option').parentNode;
    groupName.querySelectorAll('label').forEach(l => {
        l.style.backgroundColor = '';
        l.style.boxShadow = '';
    });
    
    // Highlight selected option
    label.style.backgroundColor = '#e3f2fd';
    label.style.boxShadow = '0 2px 8px rgba(100, 181, 246, 0.3)';
}

function updateProgress() {
    // Count completed patterns
    const radios = document.querySelectorAll('input[type="radio"]:checked');
    const progress = Math.floor((radios.length / 6) * 100);
    
    // Update accuracy meter if exists
    const meterFill = document.querySelector('.meter-fill');
    const meterLabel = document.querySelector('.meter-label');
    if (meterFill && meterLabel) {
        meterFill.style.width = `${progress}%`;
        meterLabel.textContent = `${progress}%`;
        
        // Update stars based on progress
        updateAccuracyStars(progress);
    }
}

function updateAccuracyStars(progress) {
    const stars = document.querySelectorAll('.accuracy-stars i');
    const starCount = Math.floor(progress / 20); // 5 stars for 100%
    
    stars.forEach((star, index) => {
        if (index < starCount) {
            star.className = 'fas fa-star';
            star.style.color = '#ffd54f';
        } else {
            star.className = 'far fa-star';
            star.style.color = '#e0e0e0';
        }
    });
}

function setupInteractiveElements() {
    // Add hover effects to pattern items
    const patternItems = document.querySelectorAll('.pattern-item, .object-item, .fruit-item');
    patternItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1)';
            this.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
        });
        
        item.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.boxShadow = '';
        });
    });
    
    // Setup timer for speed challenge
    setupTimerChallenge();
    
    // Setup tournament scoring
    setupTournamentScoring();
}

function setupTimerChallenge() {
    const timerCircle = document.querySelector('.timer-circle');
    const timerText = document.querySelector('.timer-text');
    
    if (!timerCircle || !timerText) return;
    
    let timerRunning = false;
    let seconds = 0;
    let timerInterval;
    
    timerCircle.addEventListener('click', function() {
        if (!timerRunning) {
            // Start timer
            timerRunning = true;
            seconds = 0;
            timerCircle.style.borderColor = '#4caf50';
            timerCircle.style.color = '#4caf50';
            
            timerInterval = setInterval(() => {
                seconds++;
                const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
                const secs = (seconds % 60).toString().padStart(2, '0');
                timerText.textContent = `${mins}:${secs}`;
            }, 1000);
        } else {
            // Stop timer
            timerRunning = false;
            clearInterval(timerInterval);
            timerCircle.style.borderColor = '#ff9800';
            timerCircle.style.color = '#ff9800';
            
            // Show completion message
            showTimerCompletion(seconds);
        }
    });
}

function showTimerCompletion(seconds) {
    // Create completion message
    const message = document.createElement('div');
    message.innerHTML = `
        <div style="
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 0 20px rgba(0,0,0,0.2);
            text-align: center;
            z-index: 1000;
            border: 3px solid #4caf50;
            animation: popIn 0.5s;
        ">
            <h3 style="color: #4caf50; margin-bottom: 10px;">
                <i class="fas fa-stopwatch"></i> Time Complete!
            </h3>
            <p style="color: #333; margin-bottom: 15px; font-size: 18px;">
                ${Math.floor(seconds / 60)}m ${seconds % 60}s
            </p>
            <p style="color: #666; margin-bottom: 15px;">
                Great job completing the speed challenge!
            </p>
            <button onclick="this.parentElement.remove()" style="
                background: #4caf50;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 20px;
                cursor: pointer;
            ">
                Continue
            </button>
        </div>
    `;
    
    document.body.appendChild(message);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (message.parentNode) {
            message.remove();
        }
    }, 5000);
}

function setupTournamentScoring() {
    const scoreDots = document.querySelectorAll('.score-dot');
    
    scoreDots.forEach(dot => {
        dot.addEventListener('click', function() {
            if (this.classList.contains('filled')) {
                this.classList.remove('filled');
            } else {
                this.classList.add('filled');
            }
            
            // Update player ranking
            updatePlayerRanking();
        });
    });
}

function updatePlayerRanking() {
    const playerScores = document.querySelectorAll('.player-score');
    
    // Convert to array for sorting
    const players = Array.from(playerScores).map(score => {
        const name = score.querySelector('.player-name').textContent;
        const filledDots = score.querySelectorAll('.score-dot.filled').length;
        return { element: score, name, score: filledDots };
    });
    
    // Sort by score (descending)
    players.sort((a, b) => b.score - a.score);
    
    // Reorder in DOM (optional visual effect)
    const container = document.querySelector('.tournament-scores');
    if (container) {
        players.forEach(player => {
            container.appendChild(player.element);
        });
    }
}

// ===== PROGRESS SAVING =====

function savePatternProgress() {
    const progress = {
        radioSelections: {},
        timestamp: new Date().toISOString()
    };
    
    // Save radio selections
    const radios = document.querySelectorAll('input[type="radio"]');
    radios.forEach(radio => {
        if (radio.checked) {
            progress.radioSelections[radio.name] = radio.id;
        }
    });
    
    // Save to localStorage
    localStorage.setItem('patternGameProgress', JSON.stringify(progress));
}

function loadPatternProgress() {
    const saved = localStorage.getItem('patternGameProgress');
    if (saved) {
        const progress = JSON.parse(saved);
        
        // Load radio selections
        Object.entries(progress.radioSelections).forEach(([name, id]) => {
            const radio = document.querySelector(`input[name="${name}"][id="${id}"]`);
            if (radio) {
                radio.checked = true;
                radio.dispatchEvent(new Event('change'));
            }
        });
    }
}

// ===== KEYBOARD SHORTCUTS =====

function addKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Ctrl+P for print
        if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
            e.preventDefault();
            document.getElementById('printBtn').click();
        }
        
        // Spacebar for timer
        if (e.code === 'Space' && e.target === document.body) {
            e.preventDefault();
            const timerCircle = document.querySelector('.timer-circle');
            if (timerCircle) {
                timerCircle.click();
            }
        }
    });
}

// ===== PRINT OPTIMIZATION =====

// Add print-specific styles
const printOptimization = document.createElement('style');
printOptimization.textContent = `
    @media print {
        @page {
            size: A4;
            margin: 20mm;
        }
        
        /* Ensure high-quality print */
        * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }
        
        /* Hide interactive UI elements */
        input[type="radio"] {
            display: none;
        }
        
        /* Show checked options differently */
        .option input:checked + label,
        .color-option input:checked + label,
        .object-option input:checked + label {
            border: 2px solid #000 !important;
            background-color: #f0f0f0 !important;
        }
        
        /* Remove animations */
        .tip-bubble,
        .tip-card {
            animation: none !important;
        }
        
        /* Ensure patterns are clear */
        .pattern-item,
        .color-item,
        .size-item,
        .object-item,
        .fruit-item {
            border: 2px solid #000 !important;
        }
        
        /* Make answer slots obvious */
        .answer-slot {
            border: 2px dashed #000 !important;
        }
        
        /* Certificate styling for print */
        .certificate-border {
            border: 3px solid #000 !important;
        }
        
        .seal-circle {
            border: 2px solid #000 !important;
        }
    }
    
    /* Animation for pop-up messages */
    @keyframes popIn {
        0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0; }
        100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
    }
`;

document.head.appendChild(printOptimization);

// ===== GAME UTILITIES =====

function resetPatternGame() {
    // Clear all selections
    const radios = document.querySelectorAll('input[type="radio"]');
    radios.forEach(radio => {
        radio.checked = false;
    });
    
    // Clear drawing areas
    const drawingAreas = document.querySelectorAll('.drawing-box, .recall-box');
    drawingAreas.forEach(area => {
        area.innerHTML = '';
        area.style.backgroundColor = '';
    });
    
    // Reset timer
    const timerText = document.querySelector('.timer-text');
    if (timerText) {
        timerText.textContent = '00:00';
    }
    
    // Reset scores
    const scoreDots = document.querySelectorAll('.score-dot');
    scoreDots.forEach(dot => {
        dot.classList.remove('filled');
    });
    
    // Clear saved progress
    localStorage.removeItem('patternGameProgress');
    
    // Update UI
    updateProgress();
    updatePlayerRanking();
}

function showCompletionCelebration() {
    const radios = document.querySelectorAll('input[type="radio"]');
    const checkedCount = document.querySelectorAll('input[type="radio"]:checked').length;
    
    if (checkedCount === radios.length / 2) { // Assuming half are for patterns
        const celebration = document.createElement('div');
        celebration.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(135deg, #4caf50, #2e7d32);
                color: white;
                padding: 12px 24px;
                border-radius: 25px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                z-index: 1000;
                animation: slideDown 0.5s;
                display: flex;
                align-items: center;
                gap: 8px;
            ">
                <i class="fas fa-trophy"></i>
                <span>🎉 Pattern Master! All challenges completed!</span>
            </div>
        `;
        
        document.body.appendChild(celebration);
        
        setTimeout(() => {
            if (celebration.parentNode) {
                celebration.remove();
            }
        }, 3000);
    }
}

// Listen for pattern completion
document.addEventListener('change', function(e) {
    if (e.target.type === 'radio') {
        setTimeout(showCompletionCelebration, 500);
    }
});

// ===== EXPORT FUNCTIONS =====
// Make functions available globally
window.PatternGame = {
    print: function() {
        document.getElementById('printBtn').click();
    },
    
    reset: resetPatternGame,
    
    getProgress: function() {
        const radios = document.querySelectorAll('input[type="radio"]:checked');
        return {
            completed: radios.length,
            total: document.querySelectorAll('input[type="radio"]').length / 2,
            percentage: Math.round((radios.length / (document.querySelectorAll('input[type="radio"]').length / 2)) * 100)
        };
    }
};

// Auto-save every 10 seconds
setInterval(savePatternProgress, 10000);

// Save on page unload
window.addEventListener('beforeunload', savePatternProgress);