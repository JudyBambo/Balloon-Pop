
document.getElementById("displayPlayer").textContent = localStorage.getItem("PlayerName");
document.getElementById("displayTimeLeft").textContent = localStorage.getItem("GameLength") + " s";
document.getElementById("displayDifficulty").textContent = localStorage.getItem("DifficultyOption");
document.getElementById("displayGameLength").textContent = localStorage.getItem("GameLength") + " s";
document.getElementById("displayTheme").textContent = localStorage.getItem("GameTheme");

let displayScore = document.getElementById("displayScore");
let displayTime = document.getElementById("displayTimeLeft");
let poppedBalloonsDisplay = document.getElementById("displayPopped");
let escapedBalloonsDisplay = document.getElementById("displayEscaped");
let bestScoreDisplay = document.getElementById("displayBestScore");
let gameMessageArea = document.getElementById("messageArea");
let skyArea = document.getElementById("skyArea");
let gameLogArea = document.getElementById("logArea");

let savedBestScore = parseInt(localStorage.getItem("BestScore") || "0");
bestScoreDisplay.textContent = savedBestScore;
let gameInterval;
let difficulty = localStorage.getItem("DifficultyOption");
let timeInterval;
let timeLeft = parseInt(localStorage.getItem("GameLength"));
let score = 0;
let escapedBalloonCount = 0;
let poppedBalloonCount = 0;
let activeIntervals = new Set();
let pauseBtn = document.getElementById("pauseBtn");
let isPaused = false;


let gameRunning = false;
//Function to create balloons
function createBalloons(){
    //Exits if the game is not running
    if (!gameRunning) return;

    //Create a balloon element
    let balloon = document.createElement("div");
    balloon.classList.add("balloon");
    
    //Apply the theme
    let theme = localStorage.getItem("GameTheme");
    balloon.classList.add(theme);

    //Apply bonus balloons
    let isBonus = localStorage.getItem("BonusBalloons") === "true" && Math.random() < 0.3; 
    if (isBonus) {
        balloon.classList.add("bonus");
        balloon.textContent = "+20";
    }

    //Balloons position
    balloon.style.left = Math.random() * (skyArea.clientWidth - 50) + "px"; //
    balloon.style.bottom = "0px"; //Start at the bottom (0px)
    
    //Balloons movement
    let position = 0;
    let moveInterval = setInterval(() => {

        //Pause logic for balloon movement
        if (isPaused) return;

        //difficulty levels(speed) logic
        if (difficulty === "easy"){
            position +=1;
        }else if (difficulty === "medium"){
            position +=3;
        }else {
            position += 5; 
        }
        balloon.style.bottom = position + "px"; // incrementing the positon of the balloon by Xpx from the bottom of the the skyArea
        
        //Missed balloons logic
        if (position > skyArea.clientHeight){
            escapedBalloonCount++;
            escapedBalloonsDisplay.textContent = escapedBalloonCount; //updates the dislay of escaped balloons

            //Game log for missed balloons
            updateGameLog("A balloon escaped! -1 point", "escape-log");

            balloon.remove();
            clearInterval(moveInterval); //stops balloon movement once reaches the skyArea
            activeIntervals.delete(moveInterval);
        }
    },20);
    activeIntervals.add(moveInterval);

    //Balloon popping logic
    balloon.addEventListener("click", function(){

        //Change2: Check if the game is paused and disable popping if it is
        if (isPaused) return;

        //bonus ballons score logic
        if (isBonus){
            score += 20;
            updateGameLog("Bonus Balloon Popped! +20 points", "bonus-log");
        }
        else {
            score += 10;
            updateGameLog("Balloon Popped! +10 points", "pop-log");
        }

        //Logic for balloon sound
        let isSoundOn = localStorage.getItem("PopSound") === "true";
        if (isSoundOn) {
            let popSound = new Audio("Ballon_pop.mp3");
            popSound.play();
        }
        
        poppedBalloonCount++;
        poppedBalloonsDisplay.textContent = poppedBalloonCount; //updates display for pooped balloons
        displayScore.textContent = score;
        balloon.remove();
        clearInterval(moveInterval); //stops the balloon from moving once popped
    });

    skyArea.append(balloon);
}

//start countdown timer
function startTimer(){
    return setInterval(() => { // this function will run every 1000ms(1s)
        if(isPaused) return;

        timeLeft--; // decrements time left by 1s
        displayTime.textContent = timeLeft + " s" //updates the display for time lef

        //stops game when time left is 0 or less
        if(timeLeft <= 0){
            displayTime.textContent = "0 s";
            endGame();
        }
    }, 1000); 
}

//Start Game Function
function startGame(){

    gameRunning = true;
    //
    displayTime.textContent = timeLeft + " s";
    //The balloon creation 
    gameInterval = setInterval(createBalloons, 2000); //creates a balloon every 2s

    timeInterval = startTimer();
}

//End Game Function
function endGame(){
    gameRunning = false; //stops the game loop
    clearInterval(gameInterval); //stops ballons creation
    clearInterval(timeInterval); //stops the timer

    //double points logic
    let isDoublePoints = localStorage.getItem("DoublePoints") === "true";
    let finalScore;

    if(isDoublePoints){
        finalScore = score * 2;
    }else{
        finalScore = score;
    }
    displayScore.textContent = finalScore;

    //get the current best score
    let bestScore = parseInt(localStorage.getItem("BestScore") || "0");

    //update best score if current score is higher
    if (finalScore > bestScore) {
        localStorage.setItem("BestScore", finalScore.toString());
        bestScoreDisplay.textContent = finalScore;
        updateGameLog("NEW BEST SCORE!", "best-score-log");
    }

    skyArea.textContent = "GAME OVER!!!";
    skyArea.classList.add("game-over");
   
}
let startBtn = document.getElementById("startBtn");
startBtn.addEventListener("click", startGame);


//Pause/Resume Game Function

//Change 1:
/* Old function:
function pauseResume(){
    
    gameRunning = !gameRunning;
    isPaused = !gameRunning;

    if (!gameRunning){
        //Pause game 
        clearInterval(gameInterval);
        clearInterval(timeInterval);
        timeInterval = null;

        for (let interval of activeIntervals) {
            clearInterval(interval);
        }
        activeIntervals.clear();

        skyArea.classList.add("paused")
        pauseBtn.textContent = "Resume";

    }else {
        //Resume game
        gameInterval = setInterval(createBalloons,2000);
        if (!timeInterval) {
            timeInterval = startTimer();
        }
        
        skyArea.classList.remove("paused");
        pauseBtn.textContent = "Pause";
    }
}*/

//Replaced with
function pauseResume(){
    
    gameRunning = !gameRunning;
    isPaused = !gameRunning;

    if (!gameRunning){
        //Pause game 
        clearInterval(gameInterval);
        
        skyArea.classList.add("paused")
        pauseBtn.textContent = "Resume";

    }else {
        //Resume game
        gameInterval = setInterval(createBalloons,2000);
        
        skyArea.classList.remove("paused");
        pauseBtn.textContent = "Pause";
    }

}

//Save Session Function
function saveSession(){
// 1. saving the basic stats
   localStorage.setItem("savedScore", score.toString());
   localStorage.setItem("savedTimeLeft", timeLeft.toString());
   localStorage.setItem("savedPoppedBalloons", poppedBalloonCount.toString());
   localStorage.setItem("savedEscapedBalloons", escapedBalloonCount.toString());

// 2. saving the balloon positions   
    let currentBalloons = document.querySelectorAll(".balloon");
    localStorage.setItem("balloonCount", currentBalloons.length);

    for (let i = 0; i < currentBalloons.length; i++){
        let balloon = currentBalloons[i];

        //saving the balloon position with i as the key
        localStorage.setItem(`balloon_${i}_left`, balloon.style.left);
        localStorage.setItem(`balloon_${i}_bottom`, balloon.style.bottom);

        //saving the ballons as regular or bonus
        let isBonus = balloon.classList.contains("bonus") ? "true" : "false";
        localStorage.setItem(`balloon_${i}_isBonus`, isBonus);

    }
 
   alert("Game session has been saved!");
}

//helper function to recreate balloons from saved data
function recreateSavedBalloon(left, bottom, isBonus){
    
    let balloon = document.createElement("div");
    balloon.classList.add("balloon");
    //Apply theme
    balloon.classList.add(localStorage.getItem("GameTheme"));

    //Appy bonus balloon if applicable
    if (isBonus) {
        balloon.classList.add("bonus");
        balloon.textContent = "+20";
    }

    //Apply the saved position
    balloon.style.left = left;
    balloon.style.bottom = bottom;

    //balloon movement logic
    let position = parseInt(bottom);
    let moveInterval = setInterval(() => {
        if(isPaused) return;

        //difficulty levels(speed) logic
        if (difficulty === "easy") {
                position +=1;
            } else if (difficulty === "medium") {
                position += 3;
            } else {
                position += 5;
            }

        balloon.style.bottom = position + "px";
        
        if (position > skyArea.clientHeight) {
            escapedBalloonCount++;
            escapedBalloonsDisplay.textContent = escapedBalloonCount;
            balloon.remove();
            clearInterval(moveInterval);
            activeIntervals.delete(moveInterval);
        }
    }, 20);

    activeIntervals.add(moveInterval);

    //balloon popping logic
    balloon.addEventListener("click", function() {

        if (isPaused) return;

        score += isBonus ? 20 : 10;

        //balloon popping sound logic
        if (localStorage.getItem("PopSound") === "true") {
            new Audio("Ballon_pop.mp3").play();
        }

        poppedBalloonCount++;
        poppedBalloonsDisplay.textContent = poppedBalloonCount;
        displayScore.textContent = score;
        balloon.remove();
        clearInterval(moveInterval);
    });

    skyArea.append(balloon);
}

//Load Session Function
function loadSession(){

    let savedScore = localStorage.getItem("savedScore");
    let savedTimeLeft = localStorage.getItem("savedTimeLeft");
    let savedPoppedBalloons = localStorage.getItem("savedPoppedBalloons");
    let savedEscapedBalloons = localStorage.getItem("savedEscapedBalloons");

    if (savedScore !== null && savedTimeLeft !== null && savedPoppedBalloons !== null && savedEscapedBalloons !== null) {
        //Update game stats
        score = parseInt(savedScore);
        timeLeft = parseInt(savedTimeLeft);
        poppedBalloonCount = parseInt(savedPoppedBalloons);
        escapedBalloonCount = parseInt(savedEscapedBalloons);

        //Update displays
        displayScore.textContent = score;
        displayTime.textContent = timeLeft + " s";
        poppedBalloonsDisplay.textContent = poppedBalloonCount;
        escapedBalloonsDisplay.textContent = escapedBalloonCount;

        //clear existing balloons
        skyArea.innerHTML = ""; 

        //load balloons position
        let balloonCount = parseInt(localStorage.getItem("balloonCount") || "0");
        for (let i = 0; i < balloonCount; i++){
            let left = localStorage.getItem(`balloon_${i}_left`);
            let bottom = localStorage.getItem(`balloon_${i}_bottom`);
            let isBonus = localStorage.getItem(`balloon_${i}_isBonus`) === "true";

            //Helper function to bring back the balloons on the screen
            recreateSavedBalloon(left, bottom, isBonus);
        }

        clearInterval(timeInterval);
        clearInterval(gameInterval);

        //restart the timer
        timeInterval = startTimer();

        //set the game to paused
        gameRunning = false;
        isPaused = true;
        skyArea.classList.add("paused");
        pauseBtn.textContent = "Resume";

        alert("Your game session has been restored! Press Resume to start playing.");
    }
    else{
        alert("No saved game session data found.");
    }
}

//Reset Game Function
function resetGame(){
    //stops the game and clears intervals
    clearInterval(gameInterval);
    clearInterval(timeInterval);
    for (let interval of activeIntervals) {
        clearInterval(interval);
    }
    activeIntervals.clear();

    //reset the game stats
    score = 0;
    gameRunning = false;
    isPaused = false;
    poppedBalloonCount = 0;
    escapedBalloonCount = 0;

    //fetch game length from settings
    timeLeft = parseInt(localStorage.getItem("GameLength")) || 60;

    //update displays
    displayScore.textContent = "0";
    displayTime.textContent = timeLeft + " s";
    poppedBalloonsDisplay.textContent = "0";
    escapedBalloonsDisplay.textContent = "0";

    //Clear the sky
    skyArea.innerHTML = "";
    skyArea.classList.remove("paused");
    skyArea.classList.remove("game-over");

    //update pause button text
    pauseBtn.textContent = "Pause";

    //clear game log
    gameLogArea.innerHTML = "";

    if (confirm("Are you sure you want to reset the game?")) {
        alert("Game has been reset.")}
}

//Back to settings button function
function backButton(){
    window.location.href = "index.html";
}

//Game log function
function updateGameLog(message, type){
    //Create a log entry
    let logEntry = document.createElement("p");
    logEntry.textContent = `[${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}] ${message}`;

    //apply styling
    if(type){
        logEntry.classList.add(type);
    }

    //Add log entry to the log area
    gameLogArea.appendChild(logEntry);

    //Auto scroll to the latest log entry
    gameLogArea.scrollTop = gameLogArea.scrollHeight;

}

