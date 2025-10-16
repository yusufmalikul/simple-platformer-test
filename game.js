const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

canvas.width = 800;
canvas.height = 450;

const GRAVITY = 0.6;
const JUMP_FORCE = -12;
const MOVE_SPEED = 5;
const TOTAL_STARS = 10;

const player = {
    x: 50,
    y: 100,
    width: 32,
    height: 32,
    velocityX: 0,
    velocityY: 0,
    jumping: false,
    color: '#FF6B6B'
};

const platforms = [
    { x: 0, y: 420, width: 800, height: 30 },
    { x: 150, y: 350, width: 120, height: 20 },
    { x: 350, y: 280, width: 120, height: 20 },
    { x: 550, y: 210, width: 120, height: 20 },
    { x: 250, y: 150, width: 100, height: 20 },
    { x: 600, y: 350, width: 100, height: 20 }
];

const stars = [];
let score = 0;
let gameWon = false;

const keys = {
    left: false,
    right: false,
    up: false
};

function initStars() {
    const starPositions = [
        { x: 200, y: 310 },
        { x: 400, y: 240 },
        { x: 600, y: 170 },
        { x: 300, y: 110 },
        { x: 100, y: 380 },
        { x: 700, y: 380 },
        { x: 650, y: 310 },
        { x: 500, y: 380 },
        { x: 750, y: 180 },
        { x: 50, y: 200 }
    ];
    
    starPositions.forEach(pos => {
        stars.push({
            x: pos.x,
            y: pos.y,
            size: 20,
            collected: false,
            rotation: 0
        });
    });
}

function drawStar(x, y, size, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = '#FFD700';
    ctx.strokeStyle = '#FFA500';
    ctx.lineWidth = 2;
    
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const x = Math.cos(angle) * size;
        const y = Math.sin(angle) * size;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    ctx.restore();
}

function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    ctx.fillStyle = 'white';
    ctx.fillRect(player.x + 8, player.y + 8, 6, 6);
    ctx.fillRect(player.x + 18, player.y + 8, 6, 6);
    
    ctx.fillStyle = '#333';
    ctx.fillRect(player.x + 10, player.y + 20, 12, 4);
}

function drawPlatforms() {
    platforms.forEach(platform => {
        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
        ctx.fillStyle = '#45a049';
        ctx.fillRect(platform.x, platform.y, platform.width, 5);
    });
}

function drawStars() {
    stars.forEach(star => {
        if (!star.collected) {
            star.rotation += 0.05;
            drawStar(star.x, star.y, star.size / 2, star.rotation);
        }
    });
}

function drawWinMessage() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🎉 YOU WIN! 🎉', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    ctx.fillText('All stars collected!', canvas.width / 2, canvas.height / 2 + 30);
    ctx.fillText('Refresh to play again', canvas.width / 2, canvas.height / 2 + 70);
}

function updatePlayer() {
    if (keys.left) {
        player.velocityX = -MOVE_SPEED;
    } else if (keys.right) {
        player.velocityX = MOVE_SPEED;
    } else {
        player.velocityX = 0;
    }
    
    if (keys.up && !player.jumping) {
        player.velocityY = JUMP_FORCE;
        player.jumping = true;
    }
    
    player.velocityY += GRAVITY;
    
    player.x += player.velocityX;
    player.y += player.velocityY;
    
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
    
    player.jumping = true;
    
    platforms.forEach(platform => {
        if (player.x < platform.x + platform.width &&
            player.x + player.width > platform.x &&
            player.y + player.height > platform.y &&
            player.y + player.height < platform.y + platform.height &&
            player.velocityY > 0) {
            player.y = platform.y - player.height;
            player.velocityY = 0;
            player.jumping = false;
        }
    });
    
    if (player.y > canvas.height) {
        player.x = 50;
        player.y = 100;
        player.velocityY = 0;
    }
}

function checkStarCollision() {
    stars.forEach(star => {
        if (!star.collected) {
            const dx = (player.x + player.width / 2) - star.x;
            const dy = (player.y + player.height / 2) - star.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < star.size + player.width / 2) {
                star.collected = true;
                score++;
                scoreElement.textContent = score;
                
                if (score >= TOTAL_STARS) {
                    gameWon = true;
                }
            }
        }
    });
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawPlatforms();
    drawStars();
    drawPlayer();
    
    if (!gameWon) {
        updatePlayer();
        checkStarCollision();
    } else {
        drawWinMessage();
    }
    
    requestAnimationFrame(gameLoop);
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = true;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = true;
    }
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        keys.up = true;
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = false;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = false;
    }
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        keys.up = false;
    }
});

initStars();
gameLoop();
