
console.log("Disc Golf game is running!");

// Game elements
const disc = document.getElementById("disc");
const arrow = document.getElementById("aim-arrow");
const gameArea = document.getElementById("game-area");
const scoreDisplay = document.getElementById("score");
const instructions = document.getElementById("instructions");
const basket = document.getElementById("basket");
const gameOver = document.getElementById("game-over");
const finalScore = document.getElementById("final-score");
const playAgain = document.getElementById("play-again");

// Game variables
let score = 0;
let isDragging = false;
let startX = 0;
let startY = 0;
let currentX = 0;
let currentY = 0;
let gameFinished = false;

// Start aiming
disc.addEventListener("pointerdown", function(event) {
    if (gameFinished) {
        return;
    }

    isDragging = true;

    const discRect = disc.getBoundingClientRect();
    const gameRect = gameArea.getBoundingClientRect();

    startX = discRect.left + discRect.width / 2 - gameRect.left;
    startY = discRect.top + discRect.height / 2 - gameRect.top;

    currentX = event.clientX - gameRect.left;
    currentY = event.clientY - gameRect.top;

    arrow.style.display = "block";
});

// Update aiming arrow
gameArea.addEventListener("pointermove", function(event) {
    if (!isDragging) {
        return;
    }

    const gameRect = gameArea.getBoundingClientRect();

    currentX = event.clientX - gameRect.left;
    currentY = event.clientY - gameRect.top;

    const dx = startX - currentX;
    const dy = startY - currentY;

    const distance = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    arrow.style.left = startX + "px";
    arrow.style.top = startY + "px";
    arrow.style.width = distance + "px";
    arrow.style.transform = "rotate(" + angle + "deg)";
});

// Release and throw the disc
gameArea.addEventListener("pointerup", function() {
    if (!isDragging) {
        return;
    }

    isDragging = false;
    arrow.style.display = "none";

    const dx = startX - currentX;
    const dy = startY - currentY;

    throwDisc(dx, dy);
});

// Throw the disc
function throwDisc(dx, dy) {
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 5) {
        return;
    }

    // Calculate throwing power
    const power = Math.min(distance * 2, 300);

    // Calculate direction
    const directionX = dx / distance;
    const directionY = dy / distance;

    // Calculate landing position
    let landingX = startX + directionX * power;
    let landingY = startY + directionY * power;

    // Keep the disc inside the course
    const discRadius = disc.offsetWidth / 2;

    landingX = Math.max(discRadius, Math.min(gameArea.clientWidth - discRadius, landingX));
    landingY = Math.max(discRadius, Math.min(gameArea.clientHeight - discRadius, landingY));

    // Animate the throw
    disc.style.transition = "all 0.8s ease-out";
    disc.style.left = (landingX - discRadius) + "px";
    disc.style.top = (landingY - discRadius) + "px";

    // Update score
    score++;
    scoreDisplay.textContent = score;

    // Update the disc's new position
    startX = landingX;
    startY = landingY;

    // Check if the disc landed in the basket
    if (checkBasket(landingX, landingY)) {
        gameFinished = true;

        instructions.textContent = "You made it in the basket!";
        finalScore.textContent = score;
        gameOver.style.display = "block";

        // Stop interaction with the course
        gameArea.style.pointerEvents = "none";
    } else {
        instructions.textContent = "Disc landed! Aim again to take your next throw.";
    }
}

// Check if the disc landed in the basket
function checkBasket(landingX, landingY) {
    const basketRect = basket.getBoundingClientRect();
    const gameRect = gameArea.getBoundingClientRect();

    const basketX = basketRect.left - gameRect.left + basketRect.width / 2;
    const basketY = basketRect.top - gameRect.top + basketRect.height / 2;

    const distance = Math.sqrt(
        (landingX - basketX) ** 2 +
        (landingY - basketY) ** 2
    );

    return distance < 45;
}

// Restart the game
playAgain.addEventListener("click", function() {
    // Reset game variables
    score = 0;
    gameFinished = false;
    isDragging = false;
    startX = 95;
    startY = 225;
    currentX = 0;
    currentY = 0;

    // Reset score
    scoreDisplay.textContent = score;

    // Reset disc position
    disc.style.transition = "none";
    disc.style.left = "80px";
    disc.style.top = "210px";

    // Hide aiming arrow
    arrow.style.display = "none";

    // Re-enable the game area
    gameArea.style.pointerEvents = "auto";

    // Hide game over screen
    gameOver.style.display = "none";

    // Reset instructions
    instructions.textContent = "Drag from the disc to aim, then release to throw!";
});
