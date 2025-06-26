// Game canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
let gameRunning = false;
let gameStarted = false;
let score = 0;
let highScore = localStorage.getItem('rocketRushHighScore') || 0;
let gameSpeed = 3;

// Rocket ship properties
const rocket = {
    x: 80,
    y: canvas.height / 2,
    width: 30,
    height: 20,
    velocity: 0,
    gravity: 0.15,
    jumpPower: -6,
    angle: 0,
    shield: false,
    shieldTime: 0
};

// Game objects arrays
let asteroids = [];
let powerUps = [];
let particles = [];
let stars = [];

// Game settings
const asteroidWidth = 60;
const asteroidGap = 280;
const asteroidFrequency = 280;
let frameCount = 0;

// Initialize high score display
document.getElementById('highScore').textContent = highScore;

// Create star field background
function createStars() {
    stars = [];
    for (let i = 0; i < 100; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 1,
            speed: Math.random() * 0.5 + 0.2
        });
    }
}

// Create particle effect
function createParticles(x, y, color, count = 5) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            life: 1,
            decay: Math.random() * 0.02 + 0.01,
            size: Math.random() * 4 + 2,
            color: color
        });
    }
}

// Rocket ship class with enhanced graphics
function drawRocket() {
    ctx.save();
    ctx.translate(rocket.x + rocket.width/2, rocket.y + rocket.height/2);
    ctx.rotate(rocket.angle);
    
    // Rocket body
    if (rocket.shield) {
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, rocket.width/2 + 5, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    // Main body
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(-rocket.width/2, -rocket.height/2, rocket.width, rocket.height);
    
    // Rocket tip
    ctx.fillStyle = '#f39c12';
    ctx.beginPath();
    ctx.moveTo(rocket.width/2, 0);
    ctx.lineTo(rocket.width/2 + 15, -8);
    ctx.lineTo(rocket.width/2 + 15, 8);
    ctx.closePath();
    ctx.fill();
    
    // Rocket fins
    ctx.fillStyle = '#34495e';
    ctx.fillRect(-rocket.width/2 - 8, -rocket.height/2 + 5, 8, 8);
    ctx.fillRect(-rocket.width/2 - 8, rocket.height/2 - 13, 8, 8);
    
    // Thrust effect
    if (rocket.velocity < 0) {
        ctx.fillStyle = '#f1c40f';
        ctx.fillRect(-rocket.width/2 - 15, -5, 15, 10);
        ctx.fillStyle = '#e67e22';
        ctx.fillRect(-rocket.width/2 - 12, -3, 8, 6);
        
        // Thrust particles
        if (Math.random() < 0.7) {
            createParticles(rocket.x - 10, rocket.y + rocket.height/2, '#f39c12', 2);
        }
    }
    
    ctx.restore();
}

// Asteroid class
class Asteroid {
    constructor(x, gapY) {
        this.x = x;
        this.gapY = gapY;
        this.passed = false;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
    }
    
    update() {
        this.x -= gameSpeed;
        this.rotation += this.rotationSpeed;
        
        if (!this.passed && this.x + asteroidWidth < rocket.x) {
            this.passed = true;
            score++;
            document.getElementById('score').textContent = score;
            
            // Increase game speed gradually
            if (score % 10 === 0) {
                gameSpeed += 0.1;
            }
        }
    }
    
    draw() {
        // Top asteroid
        this.drawAsteroidPart(this.x, 0, this.gapY);
        // Bottom asteroid
        this.drawAsteroidPart(this.x, this.gapY + asteroidGap, canvas.height - (this.gapY + asteroidGap));
    }
    
    drawAsteroidPart(x, y, height) {
        ctx.save();
        ctx.translate(x + asteroidWidth/2, y + height/2);
        ctx.rotate(this.rotation);
        
        // Create jagged asteroid shape
        ctx.fillStyle = '#7f8c8d';
        ctx.strokeStyle = '#34495e';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        const sides = 8;
        for (let i = 0; i < sides; i++) {
            const angle = (i / sides) * Math.PI * 2;
            const radius = (asteroidWidth/2) * (0.8 + Math.sin(angle * 3) * 0.2);
            const px = Math.cos(angle) * radius;
            const py = Math.sin(angle) * radius * (height / asteroidWidth);
            
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        ctx.restore();
    }
    
    checkCollision() {
        if (rocket.shield) return false;
        
        // Simple bounding box collision
        const rocketRight = rocket.x + rocket.width;
        const rocketBottom = rocket.y + rocket.height;
        const asteroidRight = this.x + asteroidWidth;
        
        if (rocketRight > this.x && rocket.x < asteroidRight) {
            if (rocket.y < this.gapY || rocketBottom > this.gapY + asteroidGap) {
                return true;
            }
        }
        return false;
    }
}

// Power-up class
class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'shield', 'score', 'slow'
        this.collected = false;
        this.pulse = 0;
    }
    
    update() {
        this.x -= gameSpeed;
        this.pulse += 0.1;
        
        // Check collection
        if (!this.collected && 
            rocket.x < this.x + 25 && rocket.x + rocket.width > this.x &&
            rocket.y < this.y + 25 && rocket.y + rocket.height > this.y) {
            this.collect();
        }
    }
    
    draw() {
        if (this.collected) return;
        
        ctx.save();
        ctx.translate(this.x + 12.5, this.y + 12.5);
        
        const pulseSize = 1 + Math.sin(this.pulse) * 0.2;
        ctx.scale(pulseSize, pulseSize);
        
        switch (this.type) {
            case 'shield':
                ctx.fillStyle = '#00ffff';
                ctx.strokeStyle = '#0099cc';
                break;
            case 'score':
                ctx.fillStyle = '#f1c40f';
                ctx.strokeStyle = '#f39c12';
                break;
            case 'slow':
                ctx.fillStyle = '#9b59b6';
                ctx.strokeStyle = '#8e44ad';
                break;
        }
        
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        // Draw star shape
        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2;
            const radius = i % 2 === 0 ? 12 : 6;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        ctx.restore();
    }
    
    collect() {
        this.collected = true;
        createParticles(this.x, this.y, '#f1c40f', 8);
        
        switch (this.type) {
            case 'shield':
                rocket.shield = true;
                rocket.shieldTime = 300; // 5 seconds at 60fps
                break;
            case 'score':
                score += 5;
                document.getElementById('score').textContent = score;
                break;
            case 'slow':
                gameSpeed = Math.max(1, gameSpeed - 1);
                setTimeout(() => gameSpeed += 1, 3000);
                break;
        }
    }
}

// Update particles
function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        p.vx *= 0.98;
        p.vy *= 0.98;
        
        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

// Draw particles
function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size/2, p.y - p.size/2, p.size, p.size);
        ctx.globalAlpha = 1;
    });
}

// Update and draw stars
function updateStars() {
    stars.forEach(star => {
        star.x -= star.speed;
        if (star.x < 0) {
            star.x = canvas.width;
            star.y = Math.random() * canvas.height;
        }
    });
}

function drawStars() {
    ctx.fillStyle = '#ffffff';
    stars.forEach(star => {
        ctx.globalAlpha = 0.6;
        ctx.fillRect(star.x, star.y, star.size, star.size);
        ctx.globalAlpha = 1;
    });
}

// Game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#0a0a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    updateStars();
    drawStars();
    
    if (gameRunning) {
        // Update rocket
        rocket.velocity += rocket.gravity;
        rocket.y += rocket.velocity;
        rocket.angle = rocket.velocity * 0.05; // Tilt based on velocity
        
        // Update shield
        if (rocket.shield) {
            rocket.shieldTime--;
            if (rocket.shieldTime <= 0) {
                rocket.shield = false;
            }
        }
        
        // Boundary collision
        if (rocket.y < 0 || rocket.y + rocket.height > canvas.height) {
            gameOver();
        }
        
        // Generate asteroids
        if (frameCount % asteroidFrequency === 0) {
            const gapY = Math.random() * (canvas.height - asteroidGap - 100) + 50;
            asteroids.push(new Asteroid(canvas.width, gapY));
        }
        
        // Generate power-ups occasionally
        if (frameCount % 200 === 0 && Math.random() < 0.9) {
            const types = ['shield', 'score', 'slow'];
            const type = types[Math.floor(Math.random() * types.length)];
            const y = Math.random() * (canvas.height - 50) + 25;
            powerUps.push(new PowerUp(canvas.width, y, type));
        }
        
        // Update asteroids
        for (let i = asteroids.length - 1; i >= 0; i--) {
            asteroids[i].update();
            
            if (asteroids[i].checkCollision()) {
                gameOver();
            }
            
            if (asteroids[i].x + asteroidWidth < 0) {
                asteroids.splice(i, 1);
            }
        }
        
        // Update power-ups
        for (let i = powerUps.length - 1; i >= 0; i--) {
            powerUps[i].update();
            
            if (powerUps[i].x + 25 < 0) {
                powerUps.splice(i, 1);
            }
        }
        
        frameCount++;
    }
    
    // Draw everything
    updateParticles();
    drawParticles();
    
    asteroids.forEach(asteroid => asteroid.draw());
    powerUps.forEach(powerUp => powerUp.draw());
    
    drawRocket();
    
    // Draw shield indicator
    if (rocket.shield) {
        ctx.fillStyle = '#00ffff';
        ctx.font = '16px Arial';
        ctx.fillText('SHIELD ACTIVE', canvas.width - 150, 30);
    }
    
    requestAnimationFrame(gameLoop);
}

// Game over function
function gameOver() {
    gameRunning = false;
    
    // Update high score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('rocketRushHighScore', highScore);
        document.getElementById('highScore').textContent = highScore;
    }
    
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').style.display = 'block';
    
    // Explosion effect
    createParticles(rocket.x + rocket.width/2, rocket.y + rocket.height/2, '#ff6b6b', 15);
}

// Start game function
function startGame() {
    gameRunning = true;
    gameStarted = true;
    score = 0;
    gameSpeed = 3;
    frameCount = 0;
    
    rocket.y = canvas.height / 2;
    rocket.velocity = 0;
    rocket.angle = 0;
    rocket.shield = false;
    rocket.shieldTime = 0;
    
    asteroids = [];
    powerUps = [];
    particles = [];
    
    document.getElementById('score').textContent = score;
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('gameOver').style.display = 'none';
}

// Restart game function
function restartGame() {
    startGame(); // Use the same logic as starting
}

// Input handlers
function jump() {
    if (gameRunning) {
        rocket.velocity = rocket.jumpPower;
        createParticles(rocket.x - 5, rocket.y + rocket.height/2, '#f39c12', 3);
    }
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (!gameStarted) {
            startGame();
        } else if (!gameRunning) {
            restartGame();
        } else {
            jump();
        }
    }
});

canvas.addEventListener('click', () => {
    if (!gameStarted) {
        startGame();
    } else if (!gameRunning) {
        restartGame();
    } else {
        jump();
    }
});

// Initialize game
createStars();
gameLoop(); 