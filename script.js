// Grab the canvas and the drawing context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas dimensions
canvas.width = 800;
canvas.height = 400;

// Game Constants
const gravity = 0.8;
const boltSpeed = 10;

// Game State
let player = {
    x: 50,
    y: 300,
    width: 30,
    height: 30,
    color: '#3498db', // Blue Square
    dx: 0,
    dy: 0,
    jumpPower: -15,
    grounded: false
};

let bolts = [];
let enemies = [];
let keys = {};

// Helper: Random color generator for triangles
function getRandomColor() {
    const colors = ['#e74c3c', '#f1c40f', '#2ecc71', '#e67e22', '#1abc9c'];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Spawn an enemy triangle
function spawnEnemy() {
    enemies.push({
        x: canvas.width + 50,
        y: 340,
        size: 30,
        color: getRandomColor(),
        health: 3,
        flicker: 0, // Frames remaining to flicker
        isDefeated: false
    });
}

// Draw equilateral triangle
function drawTriangle(enemy) {
    if (enemy.flicker % 4 > 2) return; // Skip drawing to create flicker effect

    ctx.fillStyle = enemy.color;
    ctx.beginPath();
    ctx.moveTo(enemy.x, enemy.y); // Top point
    ctx.lineTo(enemy.x - enemy.size / 2, enemy.y + enemy.size); // Bottom left
    ctx.lineTo(enemy.x + enemy.size / 2, enemy.y + enemy.size); // Bottom right
    ctx.closePath();
    ctx.fill();
}

// Handle key inputs
window.addEventListener('keydown', (e) => keys[e.code] = true);
window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'Space') fireBolt();
});

function fireBolt() {
    bolts.push({
        x: player.x + player.width,
        y: player.y + player.height / 2,
        width: 15,
        height: 4,
        state: 'projectile', // 'projectile' or 'explosion'
        timer: 0 // Used for explosion duration
    });
}

function update() {
    // Player movement
    if (keys['ArrowRight']) player.dx = 5;
    else if (keys['ArrowLeft']) player.dx = -5;
    else player.dx = 0;

    if (keys['ArrowUp'] && player.grounded) {
        player.dy = player.jumpPower;
        player.grounded = false;
    }

    // Apply gravity
    player.dy += gravity;
    player.x += player.dx;
    player.y += player.dy;

    // Floor collision
    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
        player.dy = 0;
        player.grounded = true;
    }

    // Update lightning bolts
    bolts.forEach((bolt, bIndex) => {
        if (bolt.state === 'projectile') {
            bolt.x += boltSpeed;
            
            // Collision with enemies
            enemies.forEach((enemy) => {
                if (!enemy.isDefeated && 
                    bolt.x < enemy.x + enemy.size/2 &&
                    bolt.x + bolt.width > enemy.x - enemy.size/2 &&
                    bolt.y < enemy.y + enemy.size &&
                    bolt.y + bolt.height > enemy.y) {
                    
                    // Trigger Explosion State
                    bolt.state = 'explosion';
                    enemy.health--;
                    
                    if (enemy.health > 0) {
                        enemy.flicker = 20; // Short flicker for damage
                    } else {
                        enemy.flicker = 60; // Long flicker for defeat
                        enemy.isDefeated = true;
                    }
                }
            });

            if (bolt.x > canvas.width) bolts.splice(bIndex, 1);
        } else {
            // Explosion logic: stays for 10 frames then vanishes
            bolt.timer++;
            if (bolt.timer > 10) bolts.splice(bIndex, 1);
        }
    });

    // Update Enemies
    enemies.forEach((enemy, eIndex) => {
        enemy.x -= 2; // Move toward player
        if (enemy.flicker > 0) enemy.flicker--;
        if (enemy.isDefeated && enemy.flicker === 0) enemies.splice(eIndex, 1);
    });

    if (Math.random() < 0.01) spawnEnemy(); // Randomly spawn enemies
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Player
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Draw Enemies
    enemies.forEach(drawTriangle);

    // Draw ligthning bolts
    bolts.forEach((bolt) => {
        if (bolt.state === 'projectile') {
            // Flicker purple effect
            const purples = ['#9b59b6', '#8e44ad', '#D8BFD8'];
            ctx.fillStyle = purples[Math.floor(Math.random() * purples.length)];
            ctx.fillRect(bolt.x, bolt.y, bolt.width, bolt.height);
        } else {
            // Draw 'explosion' circle
            ctx.fillStyle = '#D8BFD8';
            ctx.beginPath();
            ctx.arc(bolt.x, bolt.y, 8, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    requestAnimationFrame(() => {
        update();
        draw();
    });
}

// Start Game
draw();