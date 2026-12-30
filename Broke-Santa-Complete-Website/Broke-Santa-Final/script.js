const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

let balance = 0;
let spirit = 12;
let reindeer = 0;
let soundOn = false;
let cookieScore = 0;
let cookieTimer = null;
let cookieActive = false;
let toastTimer = null;

const roasts = [
  "The Grinch said we were a family. Then he removed me from the family plan.",
  "My boss told me to think outside the box. So I got fired outside the North Pole.",
  "He said I was replaceable. Mate, you replaced eight flying reindeer with a spreadsheet.",
  "Santa Inc. has unlimited PTO. I know because I'm permanently not working.",
  "The HR elf said 'we're going in a different direction'. The direction was unemployment.",
  "I gave that man a lump of coal. He put it in the company expense report."
];
const jobData = {
  delivery: {icon:"🛵", lines:["Order for 1 large pizza. Destination: the North Pole. Delivery fee: more than Santa's net worth.","Customer note: 'Don't ring the bell, the reindeer are sleeping.' Santa rang it anyway."] , pay:35},
  security: {icon:"🕶️", lines:["Santa guarded the mall entrance. He let 14 people in, but stopped a child carrying cookies for 'suspicious snack activity'.","Shift complete. Santa's only incident report: 'A snowman looked at me funny.'"],pay:25},
  influencer: {icon:"📱", lines:["Santa posted 'GRWM: fired edition'. It got 3 views. Two were his mum. One was the Grinch hate-watching.","Brand deal secured! One free noodle cup in exchange for 9 reels and his dignity."],pay:55},
  intern: {icon:"💻", lines:["Santa made 47 slides for a meeting that could have been an email. The manager called him 'a culture fit'. No salary.","Congratulations! Santa earned a certificate in unpaid labour. Redeemable for absolutely nothing."],pay:0}
};
const survivalQuotes = [
  "“Day 1 without a salary. I have started eating the gift wrappers.”",
  "“The reindeer asked for fuel money. I told them to believe in themselves.”",
  "“My last meal was a cookie crumb. It was a big crumb, to be fair.”",
  "“I applied for 38 jobs. One asked for 5 years of sleigh experience.”",
  "“The Grinch has my pension. I have his Netflix password.”"
];

function updateStats(){
  $("#balanceStat").textContent = `₹${balance}`;
  $("#spiritStat").textContent = `${Math.min(spirit,100)}%`;
  $("#reindeerStat").textContent = `${reindeer} / 8`;
  $("#fundLabel").textContent = `₹${balance} / ₹500`;
  $("#fundFill").style.width = `${Math.min(balance/500*100,100)}%`;
}
function notify(text){
  const toast=$("#toast");
  toast.textContent=text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove("show"),2600);
}
// Santa's signature laugh clip, followed by the existing spoken dialogue.
const santaLaugh = new Audio("audio/santa-ho-ho-ho.mp3");
santaLaugh.preload = "auto";

function speak(text){
  if(!soundOn) return;
  if("speechSynthesis" in window) speechSynthesis.cancel();

  // Replay the uploaded Santa laugh from the beginning for each interaction.
  santaLaugh.pause();
  santaLaugh.currentTime = 0;
  const sayDialogue = () => {
    if(!soundOn || !("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    utterance.pitch = .85;
    speechSynthesis.speak(utterance);
  };
  santaLaugh.onended = sayDialogue;
  santaLaugh.play().catch(() => {
    // If the browser blocks audio playback, keep the existing speech fallback.
    sayDialogue();
  });
}
function santaSays(text){
  $("#speechBubble").innerHTML=text;
  speak(text.replace(/<br>/g," "));
}
function shakeSanta(){
  const santa=$("#heroSanta");
  santa.classList.remove("santa-shake");
  void santa.offsetWidth;
  santa.classList.add("santa-shake");
  setTimeout(()=>santa.classList.remove("santa-shake"),1100);
}
function makeSnow(){
  const flake=document.createElement("span");
  flake.className="flake";
  flake.textContent=Math.random()>.5?"✳":"❄";
  flake.style.left=Math.random()*100+"vw";
  flake.style.fontSize=(8+Math.random()*12)+"px";
  flake.style.animationDuration=(5+Math.random()*7)+"s";
  $("#snowLayer").appendChild(flake);
  setTimeout(()=>flake.remove(),12500);
}
setInterval(makeSnow,420);

$("#soundToggle").addEventListener("click",()=>{
  soundOn=!soundOn;
  $("#soundToggle").textContent=`SOUND: ${soundOn?"ON":"OFF"}`;
  $("#soundToggle").setAttribute("aria-pressed",String(soundOn));
  if(soundOn) speak("Testing. I am broke, not broken.");
  else if("speechSynthesis" in window) speechSynthesis.cancel();
});
$("#hearStory").addEventListener("click",()=>{
  const line="Dear North Pole. After reviewing your festive deliverables, we regret to inform you that you have been fired. Please return the sleigh, the reindeer, and the office mug. Regards, management.";
  santaSays("“I got fired by email. They didn't even give me a goodbye cookie.”");
  speak(line);
});
$("#heroSanta").addEventListener("click",()=>{
  shakeSanta();
  const lines=["Please don't tap the glass. I'm not in a zoo. I'm in debt.","I used to check who's naughty or nice. Now I check my bank balance. Both are disappointing.","Can you lend me 20 rupees? I promise I'm good for it. Probably.","My sleigh got repossessed. Even the tow truck said 'rough year, boss'.","Ho ho... no. Just no. Rent is due."];
  santaSays(lines[Math.floor(Math.random()*lines.length)]);
  spirit=Math.max(0,spirit-1);updateStats();
});

$("#heroSanta").addEventListener("keydown", event => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    $("#heroSanta").click();
  }
});

// Every part of Santa has its own reaction. The character is the main attraction.
const santaReactions = {
  hat: ["This hat is my only remaining asset. Please do not appraise it.", "The hat says CEO. My bank account says unemployed.", "One size fits all. Except my financial problems."],
  face: ["This is my professional smile. It costs extra now.", "I have seen things. Mostly rejection emails.", "Ho. Ho. Hold on — is that a job offer?"],
  belly: ["THAT'S NOT A BUTTON!", "Six-pack? No. That's a family-sized pack of regret.", "I used to be full of Christmas spirit. Now it's instant noodles."],
  pocket: ["Wallet check: one expired coupon and a picture of the old sleigh.", "My wallet is on airplane mode. No incoming funds.", "I have two coins. One is emotionally attached to the other."]
};
$$(".character-controls button").forEach(button => {
  button.addEventListener("click", event => {
    event.stopPropagation();
    const part = button.dataset.part;
    const lines = santaReactions[part];
    santaSays(lines[Math.floor(Math.random() * lines.length)]);
    const santa = $("#heroSanta");
    santa.classList.remove("santa-shake", "santa-reaction");
    void santa.offsetWidth;
    santa.classList.add("santa-reaction");
    if (part === "pocket") notify("Inventory: 0 rupees. 100% desperation.");
    if (part === "belly") notify("Santa has filed a complaint against your finger.");
  });
});
$("#dramaBtn").addEventListener("click",()=>{
  const card=$(".firing-card");
  card.animate([{transform:"rotate(-2deg) translateX(0)"},{transform:"rotate(2deg) translateX(8px)"},{transform:"rotate(-4deg) translateX(-5px)"},{transform:"rotate(-2deg)"}],{duration:650});
  santaSays("“They said it was a restructuring. I was the structure.”");
  notify("HR has left the chat.");
});
$$(".job-card").forEach(card=>{
  card.addEventListener("click",()=>{
    $$(".job-card").forEach(c=>c.classList.remove("selected"));
    card.classList.add("selected");
    const job=jobData[card.dataset.job];
    const result=job.lines[Math.floor(Math.random()*job.lines.length)];
    if(job.pay>0){balance+=job.pay;spirit=Math.min(100,spirit+5);}
    $("#jobResult").innerHTML=`<span class="result-icon">${job.icon}</span><p>${result}<br><b>${job.pay?`Pay received: ₹${job.pay}`:"Pay received: ₹0 (exposure is not legal tender)"}</b></p>`;
    updateStats();santaSays(result);
    notify(job.pay?`Santa earned ₹${job.pay}. A tiny financial comeback!`:"Santa earned valuable experience. He cannot eat experience.");
  });
});
$("#donateBtn").addEventListener("click",()=>{
  balance+=10;
  spirit=Math.min(100,spirit+8);
  if(balance>=100 && reindeer<8){reindeer=Math.min(8,Math.floor(balance/100));}
  $("#survivalQuote").textContent=survivalQuotes[Math.floor(Math.random()*survivalQuotes.length)];
  updateStats();
  notify("₹10 game money added. Santa says: you're a legend.");
  santaSays("“A contribution! I can almost smell financial stability!”");
});
$("#roastBtn").addEventListener("click",()=>{
  const line=roasts[Math.floor(Math.random()*roasts.length)];
  $("#roastLine").textContent=`“${line}”`;
  santaSays("“I've got 200 years of workplace grievances and a microphone.”");
});
$("#finalButton").addEventListener("click",()=>{
  const messages=["YOU GOT THIS, BIG CLAUS. NOW GO GET THAT BAG.","Remember: when one door closes, break into the cookie factory.","You're not unemployed. You're between sleighs.","The North Pole believes in you. The bank does not, but we move."];
  $("#finalMessage").textContent=messages[Math.floor(Math.random()*messages.length)];
  spirit=Math.min(100,spirit+10);updateStats();
  $("#heroSanta").classList.add("santa-dance");
  setTimeout(()=>$("#heroSanta").classList.remove("santa-dance"),1500);
});

// Cookie-catching mini-game
function spawnCookie(){
  if(!cookieActive)return;
  const arena=$("#cookieArena");
  const cookie=document.createElement("button");
  cookie.className="falling-cookie";
  cookie.textContent="🍪";
  cookie.setAttribute("aria-label","Catch cookie");
  cookie.style.left=(Math.random()*80+5)+"%";
  cookie.addEventListener("click",()=>{
    if(!cookieActive)return;
    cookieScore++;
    $("#cookieScore").textContent=cookieScore;
    cookie.remove();
    balance+=5;updateStats();
    notify("+5 points and ₹5. Santa has acquired a snack.");
  });
  arena.appendChild(cookie);
  setTimeout(()=>cookie.remove(),2450);
}
$("#startCookie").addEventListener("click",()=>{
  if(cookieActive)return;
  cookieActive=true;cookieScore=0;$("#cookieScore").textContent="0";
  $("#cookieInstructions").textContent="CATCH THEM! 🍪";
  $("#startCookie").textContent="GAME RUNNING";
  const spawn=setInterval(()=>{if(cookieActive)spawnCookie();},650);
  cookieTimer=setTimeout(()=>{
    cookieActive=false;clearInterval(spawn);
    $$(".falling-cookie").forEach(c=>c.remove());
    $("#cookieInstructions").textContent=`TIME! You caught ${cookieScore} cookies.`;
    $("#startCookie").textContent="PLAY AGAIN";
    notify(`Cookie shift over. Final score: ${cookieScore}`);
  },12000);
});

// HR meeting mini-game
let meetingResolved=false;
$("#acceptMeeting").addEventListener("click",()=>{
  meetingResolved=true;
  $("#meetingResult").textContent="You accepted a 2-hour meeting with no agenda. Santa has lost 2 hours of his life.";
  notify("Meeting accepted. Productivity has left the building.");
  spirit=Math.max(0,spirit-5);updateStats();
});
$("#declineMeeting").addEventListener("click",()=>{
  meetingResolved=true;
  $("#meetingResult").textContent="DECLINED! Santa escaped. HR has scheduled a meeting to discuss your decline.";
  notify("You escaped! A new meeting invite is already on its way.");
  balance+=15;spirit=Math.min(100,spirit+5);updateStats();
});

document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && "speechSynthesis" in window)speechSynthesis.cancel();
});
updateStats();
santaSays("I used to deliver presents. Now I need a present. 😭");
