// Magnolia SVG Template
const magnoliaSVGTemplate = `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="magnolia-svg" preserveAspectRatio="xMidYMid meet">
  <g fill="CURRENT_COLOR">
    <path d="M 30,30 C 15,50 35,75 50,85 C 40,65 35,45 30,30 Z" opacity="0.8" />
    <path d="M 70,30 C 85,50 65,75 50,85 C 60,65 65,45 70,30 Z" opacity="0.8" />
    <path d="M 20,50 C 10,70 30,85 50,85 C 30,80 25,65 20,50 Z" opacity="0.9" />
    <path d="M 80,50 C 90,70 70,85 50,85 C 70,80 75,65 80,50 Z" opacity="0.9" />
    <path d="M 50,15 C 25,35 30,70 50,85 C 70,70 75,35 50,15 Z" opacity="1" />
    <path d="M 50,35 C 37,50 42,75 50,80 C 58,75 63,50 50,35 Z" opacity="0.85" fill="#ffffff" style="mix-blend-mode: overlay;" />
  </g>
  <path d="M 44,82 C 44,87 56,87 56,82 Z" fill="#5c4033" />
  <path d="M 50,84 L 50,98" stroke="#4a5d23" stroke-width="4" stroke-linecap="round" />
</svg>
`;

// Game State
let level = 1;
let score = 0;
let timeLeft = 60.0;
let timerInterval = null;
let currentTargetColor = '';
let currentDecoyColor = '';

// DOM Elements
const screens = {
    start: document.getElementById('start-screen'),
    game: document.getElementById('game-screen'),
    gameOver: document.getElementById('game-over-screen')
};

const displays = {
    level: document.getElementById('level-display'),
    score: document.getElementById('score-display'),
    timer: document.getElementById('timer-display'),
    finalScore: document.getElementById('final-score-display')
};

const elements = {
    targetMagnolia: document.getElementById('target-magnolia'),
    grid: document.getElementById('magnolia-grid'),
    toast: document.getElementById('toast'),
    startLogo: document.getElementById('start-logo')
};

const buttons = {
    start: document.getElementById('start-btn'),
    restart: document.getElementById('restart-btn')
};

// Initialize
function init() {
    // Add a logo magnolia
    elements.startLogo.innerHTML = getMagnoliaSVG('hsl(330, 80%, 70%)');
    
    // Event listeners
    buttons.start.addEventListener('click', startGame);
    buttons.restart.addEventListener('click', startGame);
}

// Helper Functions
function getMagnoliaSVG(color) {
    return magnoliaSVGTemplate.replace('CURRENT_COLOR', color);
}

function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

function showToast(message, duration = 2000) {
    elements.toast.textContent = message;
    elements.toast.classList.add('show');
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, duration);
}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Color Generation Logic
function generateColors() {
    const hue = getRandomInt(0, 360);
    const saturation = getRandomInt(60, 90);
    const lightness = getRandomInt(50, 80);
    
    // As level increases, the difference in lightness becomes smaller (harder)
    // Level 1: diff = 30, Level 20: diff = 5
    const difficultyFactor = Math.max(5, 30 - (level * 1.5));
    
    // Randomly decide if decoy is lighter or darker
    let decoyLightness = lightness + (Math.random() > 0.5 ? difficultyFactor : -difficultyFactor);
    
    // Ensure lightness stays within valid bounds
    if (decoyLightness > 95) decoyLightness -= (difficultyFactor * 2);
    if (decoyLightness < 20) decoyLightness += (difficultyFactor * 2);

    currentTargetColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    currentDecoyColor = `hsl(${hue}, ${saturation}%, ${decoyLightness}%)`;
}

// Game Logic
function startGame() {
    level = 1;
    score = 0;
    timeLeft = 60.0;
    
    updateDisplays();
    setupLevel();
    showScreen('game');
    
    clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 100);
}

function updateTimer() {
    timeLeft -= 0.1;
    if (timeLeft <= 0) {
        timeLeft = 0;
        endGame();
    }
    displays.timer.textContent = timeLeft.toFixed(1);
    
    // visual feedback when time is low
    if(timeLeft <= 10) {
        displays.timer.style.color = '#ff7675';
    } else {
        displays.timer.style.color = 'var(--text-primary)';
    }
}

function setupLevel() {
    generateColors();
    
    // Determine grid size
    let gridSizeOptions = [2, 3, 4, 5];
    let gridIndex = Math.min(Math.floor((level - 1) / 3), 3); // upgrades size every 3 levels
    let gridSize = gridSizeOptions[gridIndex];
    let totalItems = gridSize * gridSize;
    
    // Update target
    elements.targetMagnolia.innerHTML = getMagnoliaSVG(currentTargetColor);
    
    // Update grid container class
    elements.grid.className = `grid-container grid-${gridSize}x${gridSize}`;
    elements.grid.innerHTML = '';
    
    // Select one random item to be the matching target
    const targetIndex = getRandomInt(0, totalItems - 1);
    
    for (let i = 0; i < totalItems; i++) {
        const item = document.createElement('div');
        item.className = `grid-item size-${gridSize}x${gridSize}`;
        
        let color = i === targetIndex ? currentTargetColor : currentDecoyColor;
        item.innerHTML = getMagnoliaSVG(color);
        
        item.addEventListener('click', () => handleItemClick(i === targetIndex, item));
        
        elements.grid.appendChild(item);
    }
}

function handleItemClick(isTarget, itemElement) {
    if (isTarget) {
        // Correct guess
        score += 10;
        level++;
        timeLeft = Math.min(60.0, timeLeft + 2.5); // Bonus time up to 60s
        
        // Pop animation
        itemElement.classList.add('pop');
        setTimeout(() => {
            updateDisplays();
            setupLevel();
        }, 300);
    } else {
        // Wrong guess
        timeLeft -= 3.0; // Penalty
        itemElement.classList.add('shake');
        
        // Remove class to allow re-shake
        setTimeout(() => {
            itemElement.classList.remove('shake');
        }, 400);
        
        showToast('-3 Seconds!', 1000);
    }
}

function updateDisplays() {
    displays.level.textContent = level;
    displays.score.textContent = score;
    displays.timer.textContent = timeLeft.toFixed(1);
}

function endGame() {
    clearInterval(timerInterval);
    displays.finalScore.textContent = score;
    showScreen('gameOver');
}

// Start
document.addEventListener('DOMContentLoaded', init);
