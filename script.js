// Elements
const gravity = document.getElementById("gravity");
const temperature = document.getElementById("temperature");
const light = document.getElementById("light");
const water = document.getElementById("water");
const randomness = document.getElementById("randomness");

const gravityVal = document.getElementById("gravityVal");
const tempVal = document.getElementById("tempVal");
const lightVal = document.getElementById("lightVal");
const waterVal = document.getElementById("waterVal");
const randomVal = document.getElementById("randomVal");

const habitabilityEl = document.getElementById("habitability");
const lifeDensityEl = document.getElementById("lifeDensity");
const alienContainer = document.getElementById("alienContainer");
const feedbackEl = document.getElementById("feedback");
const planetRightColumn = document.getElementById("planetRightColumn");
const habitabilityCircle = document.getElementById("habitabilityCircle");

const chatInput = document.getElementById("chatInput");
const chatBtn = document.getElementById("chatBtn");
const chatResponse = document.getElementById("chatResponse");

const simulateBtn = document.getElementById("simulateBtn");
const randomPlanetBtn = document.getElementById("randomPlanetBtn");
const simulateGenerationsBtn = document.getElementById("simulateGenerationsBtn");

const alertSound = document.getElementById("alertSound");
const successSound = document.getElementById("successSound");

const eventList = document.getElementById("eventList");
const leaderboardList = document.getElementById("leaderboardList");

// Update slider labels
[gravity, temperature, light, water, randomness].forEach(slider => {
    slider.addEventListener("input", () => {
        gravityVal.textContent = gravity.value;
        tempVal.textContent = temperature.value;
        lightVal.textContent = light.value;
        waterVal.textContent = water.value;
        randomVal.textContent = randomness.value;
    });
});

// NNDL Perceptron for habitability
const perceptronWeights = {gravity:-1, temperature:0.02, light:0.03, water:0.04, bias:0};
function step(x){
    if(x<0) return 0;
    if(x<0.5) return 1;
    if(x<1.5) return 2;
    return 3;
}

// Regression AIML for life density
const regressionCoeffs = {gravity:-10, temperature:0.5, light:0.8, water:0.6, randomness:0.2, bias:20};

// Habitability categories
const habitabilityNames = ["Dead","Sparse Life","Thriving","Chaotic"];

// Random alien shapes/colors
function getRandomAlien(){
    const shapes = ["circle","square","triangle"];
    const colors = ["#66fcf1","#45a29e","#ff8c00","#c5c6c7","#9b59b6"];
    return {shape: shapes[Math.floor(Math.random()*shapes.length)],
            color: colors[Math.floor(Math.random()*colors.length)]};
}

// Alien planets
const alienPlanets = [
    {name:"Zyphora", gravity:1.2, temperature:15, light:55, water:60, randomness:40, lifeDensity:0},
    {name:"Qorax", gravity:0.8, temperature:-5, light:70, water:30, randomness:60, lifeDensity:0},
    {name:"Veltron", gravity:1.0, temperature:25, light:45, water:50, randomness:20, lifeDensity:0}
];

// Horizontal Chart
let lifeChart;
function updateChart(inputs, lifeDensity, extraPlanets=[]){
    const ctx = document.getElementById('lifeChart').getContext('2d');
    if(lifeChart) lifeChart.destroy();

    const earth = {name:"Earth",gravity:1, temperature:20, light:50, water:70, randomness:30, lifeDensity:80};
    const planets = [earth, ...extraPlanets, {...inputs, name:"Current Planet", lifeDensity}];

    lifeChart = new Chart(ctx,{
        type:'bar',
        data:{
            labels:['Gravity','Temperature','Light','Water','Randomness','Life Density'],
            datasets: planets.map((p,i)=>({
                label:p.name,
                data:[p.gravity, p.temperature, p.light, p.water, p.randomness, p.lifeDensity],
                backgroundColor: `hsl(${i*60}, 70%, 50%)`
            }))
        },
        options:{
            indexAxis:'y',
            scales:{x:{beginAtZero:true, max:100}},
            responsive:true,
            animation:{duration:800},
            plugins:{
                tooltip:{
                    callbacks:{
                        label:function(context){
                            let val = context.raw;
                            let param = context.label;
                            return `${context.dataset.label}: ${val} (${suggestion(param, val)})`;
                        }
                    }
                }
            }
        }
    });
}

// Suggestions for chart tooltips
function suggestion(param,val){
    if(param==="Gravity"){ if(val<0.8) return "Increase gravity"; if(val>1.2) return "Decrease gravity"; }
    if(param==="Temperature"){ if(val<10) return "Increase temperature"; if(val>40) return "Decrease temperature"; }
    if(param==="Water"){ if(val<30) return "Increase water"; if(val>80) return "Reduce water"; }
    if(param==="Light"){ if(val<30) return "Increase light"; if(val>80) return "Reduce light"; }
    return "Good";
}

// Generate feedback
function generateFeedback(inputs, habitabilityIndex, lifeDensity){
    let feedback = [];
    if(habitabilityIndex<2){
        if(inputs.gravity<0.8) feedback.push("Increase gravity slightly.");
        if(inputs.gravity>1.2) feedback.push("Decrease gravity.");
        if(inputs.temperature<10) feedback.push("Increase temperature.");
        if(inputs.temperature>40) feedback.push("Decrease temperature.");
        if(inputs.water<30) feedback.push("Increase water availability.");
        if(inputs.water>80) feedback.push("Reduce water.");
        if(inputs.light<30) feedback.push("Increase light.");
        if(inputs.light>80) feedback.push("Reduce light intensity.");
        if(inputs.randomness>70) feedback.push("Reduce randomness.");
    } else feedback.push("Planet is suitable!");
    return feedback;
}

// Chatbot
function chatbotAnswer(question, inputs, habitability, lifeDensity){
    question = question.toLowerCase();
    if(question.includes("gravity")) return inputs.gravity<0.5?"Gravity too low":"Gravity okay";
    if(question.includes("temperature")) return inputs.temperature<0?"Very cold":inputs.temperature>50?"Very hot":"Moderate";
    if(question.includes("water")) return inputs.water<20?"Too little water":inputs.water>80?"Too much water":"Balanced water";
    return `Habitability: ${habitability}, Life Density: ${lifeDensity}%`;
}

// Update leaderboard
function updateLeaderboard(planetName, lifeDensity){
    const li = document.createElement("li");
    let badge = lifeDensity > 60 ? "🏆 High Life Density" : "";
    li.textContent = `${planetName}: Life Density ${lifeDensity}% ${badge}`;
    leaderboardList.appendChild(li);
}

// Planet simulation
function simulatePlanet(inputs){
    // NNDL Perceptron
    let net = perceptronWeights.gravity*inputs.gravity +
              perceptronWeights.temperature*inputs.temperature +
              perceptronWeights.light*inputs.light +
              perceptronWeights.water*inputs.water +
              perceptronWeights.bias;

    let habitabilityIndex = step(net);
    habitabilityEl.textContent = habitabilityNames[habitabilityIndex];

    // AIML Regression
    let lifeDensity = regressionCoeffs.gravity*inputs.gravity +
                      regressionCoeffs.temperature*inputs.temperature +
                      regressionCoeffs.light*inputs.light +
                      regressionCoeffs.water*inputs.water +
                      regressionCoeffs.randomness*inputs.randomness +
                      regressionCoeffs.bias;
    lifeDensity = Math.max(0, Math.min(100, Math.round(lifeDensity)));
    lifeDensityEl.textContent = lifeDensity;

    // Habitability circle: green/red
    let color = "#555"; // default Dead
    if(habitabilityIndex >= 2 && lifeDensity > 50) color = "#2ecc71"; // Green → Thriving
    else color = "#e74c3c"; // Red → Dangerous

    habitabilityCircle.style.background = color;
    habitabilityCircle.style.transform = `scale(${1 + lifeDensity / 500})`;
    habitabilityCircle.style.transition = "background 0.5s ease, transform 0.5s ease";

    // Aliens
    alienContainer.innerHTML="";
    let numAliens = 0;
    if(habitabilityIndex===3 && lifeDensity>50) numAliens=Math.floor(Math.random()*5)+5;
    else if(habitabilityIndex===2 && lifeDensity>40) numAliens=Math.floor(Math.random()*3)+2;
    else if(habitabilityIndex===1 && lifeDensity>20) numAliens=1;

    for(let i=0;i<numAliens;i++){
        const alien = document.createElement("div");
        const {shape,color} = getRandomAlien();
        alien.classList.add("alien");
        alien.style.backgroundColor=color;
        alien.style.width=20 + Math.random()*25+"px";
        alien.style.height=alien.style.width;
        alien.style.borderRadius = (shape==="circle")?"50%":(shape==="triangle")?"0":"10%";
        alienContainer.appendChild(alien);
    }

    // Feedback
    let feedback = generateFeedback(inputs, habitabilityIndex, lifeDensity);
    feedbackEl.innerHTML = feedback.join("<br>");

    // Sounds
    if(lifeDensity<30) alertSound.play();
    if(habitabilityIndex>=2 && lifeDensity>50) successSound.play();

    // Chart
    updateChart(inputs, lifeDensity, [
        {name:"Mars",gravity:0.38, temperature:-63, light:40, water:5, randomness:50, lifeDensity:0},
        {name:"Moon",gravity:0.17, temperature:-20, light:30, water:0, randomness:90, lifeDensity:0},
        {name:"Sun",gravity:27.9, temperature:5505, light:100, water:0, randomness:100, lifeDensity:0},
        ...alienPlanets
    ]);

    // Update leaderboard
    updateLeaderboard("Current Planet", lifeDensity);

    return {habitabilityIndex, lifeDensity};
}

// Simulate button
simulateBtn.addEventListener("click",()=>{
    const inputs = {
        gravity:parseFloat(gravity.value),
        temperature:parseFloat(temperature.value),
        light:parseFloat(light.value),
        water:parseFloat(water.value),
        randomness:parseFloat(randomness.value)
    };
    simulatePlanet(inputs);
});

// Presets
document.querySelectorAll(".preset").forEach(btn=>{
    btn.addEventListener("click",()=>{
        gravity.value = btn.dataset.gravity;
        temperature.value = btn.dataset.temp;
        light.value = btn.dataset.light;
        water.value = btn.dataset.water;
        randomness.value = btn.dataset.random;

        gravity.dispatchEvent(new Event('input'));
        temperature.dispatchEvent(new Event('input'));
        light.dispatchEvent(new Event('input'));
        water.dispatchEvent(new Event('input'));
        randomness.dispatchEvent(new Event('input'));

        simulateBtn.click();
    });
});

// Chatbot
chatBtn.addEventListener("click",()=>{
    const answer = chatbotAnswer(chatInput.value,{
        gravity:parseFloat(gravity.value),
        temperature:parseFloat(temperature.value),
        light:parseFloat(light.value),
        water:parseFloat(water.value),
        randomness:parseFloat(randomness.value)
    }, habitabilityEl.textContent, lifeDensityEl.textContent);
    chatResponse.textContent = answer;
});

// Random planet generator
randomPlanetBtn.addEventListener("click",()=>{
    gravity.value=(Math.random()*2).toFixed(2);
    temperature.value=(Math.random()*100-50).toFixed(0);
    light.value=(Math.random()*100).toFixed(0);
    water.value=(Math.random()*100).toFixed(0);
    randomness.value=(Math.random()*100).toFixed(0);

    gravity.dispatchEvent(new Event('input'));
    temperature.dispatchEvent(new Event('input'));
    light.dispatchEvent(new Event('input'));
    water.dispatchEvent(new Event('input'));
    randomness.dispatchEvent(new Event('input'));

    simulateBtn.click();
});

// Simulate generations (Reinforcement learning / random events)
simulateGenerationsBtn.addEventListener("click",()=>{
    eventList.innerHTML="";
    for(let gen=1; gen<=5; gen++){
        let inputs = {
            gravity:parseFloat(gravity.value),
            temperature:parseFloat(temperature.value)+Math.floor(Math.random()*10-5),
            light:parseFloat(light.value)+Math.floor(Math.random()*10-5),
            water:parseFloat(water.value)+Math.floor(Math.random()*10-5),
            randomness:parseFloat(randomness.value)
        };
        let result = simulatePlanet(inputs);
        const li = document.createElement("li");
        const events = ["Asteroid hit!","Flood!","Solar flare!","Nothing happened."];
        let eventMsg = events[Math.floor(Math.random()*events.length)];
        li.textContent=`Generation ${gen}: Habitability ${habitabilityNames[result.habitabilityIndex]}, Life Density ${result.lifeDensity}%. Event: ${eventMsg}`;
        eventList.appendChild(li);
    }
    
});
