let currentRound = null;
let roundNumber = 0, attempts = 3, score = 0, streak = 0;
let roundsPlayed = 0, correctRounds = 0, missedRounds = 0;
let shuffledChoices = [];
let bestScore = Number(localStorage.getItem("zoomBest")) || 0;
const lang = document.documentElement.lang === "fa" ? "fa" : "en";
const isFa = lang === "fa";
const T = {
 en:{attempts:"ATTEMPTS",zoom:"ZOOM LEVEL",feedback:"Choose carefully. You have three attempts.",correct:"✓ CORRECT! NICE EYES.",wrong:"NOT QUITE. LOOK CLOSER.",correctStatus:"CORRECT ANSWER",overStatus:"ROUND OVER",got:"YOU GOT IT.",miss:"NOT THIS TIME.",hidden:"The hidden object was",points:"POINTS EARNED",next:"NEXT ROUND ↗",final:"VIEW FINAL SCORE ↗"},
 fa:{attempts:"تلاش‌ها",zoom:"میزان بزرگ‌نمایی",feedback:"با دقت انتخاب کن. سه فرصت داری.",correct:"✓ درست گفتی! چشم‌هات عالیه.",wrong:"نه دقیقاً. بیشتر دقت کن.",correctStatus:"پاسخ درست",overStatus:"پایان مرحله",got:"درست حدس زدی!",miss:"این بار نشد.",hidden:"شیء پنهان‌شده",points:"امتیاز کسب‌شده",next:"مرحله بعد ↗",final:"مشاهده امتیاز نهایی ↗"}
}[lang];
const zoomStages = [8, 5.5, 3, 1];

function startGame() {
 window.zoomCurrentSessionId=String(Date.now())+"-"+Math.random().toString(16).slice(2);
 roundNumber=0; attempts=3; score=0; streak=0; roundsPlayed=0; correctRounds=0; missedRounds=0; loadRound();
}
function loadRound() {
 playSound("reveal");
 currentRound=gameData[roundNumber]; roundNumber++; attempts=3;
 document.getElementById("game-screen").hidden=false;
 document.querySelector(".hero").hidden=true;
 document.getElementById("stats").hidden=true; document.getElementById("how").hidden=true;
 document.getElementById("result-screen").hidden=true; document.getElementById("final-score-screen").hidden=true;
 document.getElementById("guess-area").hidden=false;
 document.getElementById("round-number").textContent=String(roundNumber).padStart(2,"0");
 const image=document.getElementById("mystery-image");
 image.classList.add("no-intro"); image.style.transform=`scale(${zoomStages[0]})`; image.src=currentRound.image;
 document.getElementById("image-container").classList.remove("reveal-animation");
 shuffledChoices=[...currentRound.choices].sort(()=>Math.random()-.5);
 renderChoices(); showFeedback(T.feedback,""); updateGame();
 requestAnimationFrame(()=>requestAnimationFrame(()=>image.classList.remove("no-intro")));
}
function renderChoices() {
 const container=document.getElementById("answer-options"); container.innerHTML="";
 shuffledChoices.forEach((choice,index)=>{
  const button=document.createElement("button"); button.className="answer-btn";
  const choiceIndex=currentRound.choices.indexOf(choice);
  const label=isFa ? currentRound.choicesFa[choiceIndex] : choice;
  button.textContent=`${String.fromCharCode(65+index)}. ${label}`;
  button.addEventListener("click",()=>submitAnswer(choice)); container.appendChild(button);
 });
}
function submitAnswer(choice) {
 const buttons=document.querySelectorAll(".answer-btn"); buttons.forEach(b=>b.disabled=true);
 const selectedIndex=shuffledChoices.indexOf(choice);
 const selectedButton=buttons[selectedIndex];
 const correct=currentRound.answers.includes(choice.trim().toLowerCase());
 if(correct){
  playSound("correct");
  selectedButton.classList.add("correct-answer"); showFeedback(T.correct,"success");
  document.getElementById("image-container").classList.add("reveal-animation");
  document.getElementById("mystery-image").style.transform="scale(1)";
  document.getElementById("progress-fill").style.width="100%"; document.getElementById("reveal-percent").textContent="100%";
  setTimeout(()=>{document.getElementById("image-container").classList.remove("reveal-animation");winRound();},1800); return;
 }
 playSound("wrong");
 selectedButton.classList.add("wrong-answer"); attempts--; streak=0;
 if(attempts<=0){setTimeout(endRound,500);return;}
 updateGame(); showFeedback(T.wrong,"error"); setTimeout(renderChoices,700);
}
function updateGame() {
 const stage=3-attempts;
 document.getElementById("attempt-display").textContent=`${T.attempts}: ${String(attempts).padStart(2,"0")}`;
 document.getElementById("zoom-level").textContent=`${T.zoom}: 0${attempts+1}`;
 document.getElementById("mystery-image").style.transform=`scale(${zoomStages[stage]})`;
 const reveal=[15,40,70,100][stage]; document.getElementById("reveal-percent").textContent=reveal+"%";
 document.getElementById("progress-fill").style.width=reveal+"%";
}
function showFeedback(message,type){const f=document.getElementById("feedback");f.textContent=message;f.className=type;}
function winRound(){const points=[300,200,100][3-attempts];score+=points;streak++;correctRounds++;roundsPlayed++;finishRound(true,points);}
function endRound(){
 playSound("reveal");
 missedRounds++;roundsPlayed++;streak=0;const image=document.getElementById("mystery-image");image.style.transform="scale(1)";
 document.getElementById("image-container").classList.add("reveal-animation");
 document.getElementById("progress-fill").style.width="100%";document.getElementById("reveal-percent").textContent="100%";
 setTimeout(()=>{document.getElementById("image-container").classList.remove("reveal-animation");finishRound(false,0);},1300);
}
function finishRound(won,points){
 document.getElementById("guess-area").hidden=true;document.getElementById("result-screen").hidden=false;
 document.getElementById("result-status").textContent=won?T.correctStatus:T.overStatus;
 document.getElementById("result-title").textContent=won?T.got:T.miss;
 const objectName=isFa?currentRound.nameFa:currentRound.name;
 document.getElementById("result-description").textContent=`${T.hidden} ${objectName}.`;
 document.getElementById("earned-points").textContent="+"+points;
 const last=roundNumber>=gameData.length;
 document.getElementById("next-btn").textContent=last?T.final:T.next;
 if(score>bestScore){bestScore=score;localStorage.setItem("zoomBest",bestScore);} updateStats();
}
function nextRound(){if(roundNumber>=gameData.length)showFinalScore();else loadRound();}
function showFinalScore(){
 playSound("finish");
 saveLeaderboardEntry();
 document.getElementById("result-screen").hidden=true;document.getElementById("final-score-screen").hidden=false;
 const accuracy=Math.round(correctRounds/roundsPlayed*100);
 document.getElementById("final-total-score").textContent=String(score).padStart(4,"0");
 document.getElementById("final-correct").textContent=String(correctRounds).padStart(2,"0");
 document.getElementById("final-missed").textContent=String(missedRounds).padStart(2,"0");
 document.getElementById("final-accuracy").textContent=accuracy+"%";
 document.getElementById("final-best").textContent=String(bestScore).padStart(4,"0");
}
function updateStats(){
 document.getElementById("best-score").textContent=String(bestScore).padStart(4,"0");
 document.getElementById("streak").textContent=String(streak).padStart(2,"0");
 document.getElementById("rounds").textContent=String(roundsPlayed).padStart(2,"0");
}
function backToHome(){
 document.getElementById("game-screen").hidden=true;document.getElementById("result-screen").hidden=true;
 document.getElementById("final-score-screen").hidden=true;
 document.querySelector(".hero").hidden=false;document.getElementById("stats").hidden=false;document.getElementById("how").hidden=false;
 document.getElementById("guess-area").hidden=false;document.getElementById("image-container").classList.remove("reveal-animation");
 updateStats();window.scrollTo({top:0,behavior:"smooth"});
}

function getLeaderboard(){
 try{return JSON.parse(localStorage.getItem("zoomLeaderboard")||"[]");}catch{return [];}
}
function saveLeaderboardEntry(){
 const entries=getLeaderboard();
 const sessionId=window.zoomCurrentSessionId;
 if(!sessionId || entries.some(entry=>entry.sessionId===sessionId))return;
 entries.push({sessionId,score,correct:correctRounds,missed:missedRounds,accuracy:roundsPlayed?Math.round(correctRounds/roundsPlayed*100):0,date:new Date().toISOString()});
 entries.sort((a,b)=>b.score-a.score || new Date(b.date)-new Date(a.date));
 localStorage.setItem("zoomLeaderboard",JSON.stringify(entries.slice(0,20)));
}
function renderLeaderboard(){
 const container=document.getElementById("leaderboard-list");
 const entries=getLeaderboard();
 if(!entries.length){
  container.innerHTML=`<div class="leaderboard-empty">${isFa?"هنوز هیچ بازی کاملی ثبت نشده. یک دور بازی کن تا اولین رکوردت اینجا نمایش داده شود.":"No completed sessions yet. Finish a game and your first record will appear here."}</div>`;
  return;
 }
 container.innerHTML=entries.map((entry,index)=>{
  const date=new Date(entry.date);
  const dateText=isFa?date.toLocaleDateString("fa-IR"):date.toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric"});
  const detail=isFa?`${entry.correct} درست · ${entry.missed} اشتباه · دقت ${entry.accuracy}%`:`${entry.correct} correct · ${entry.missed} missed · ${entry.accuracy}% accuracy`;
  return `<div class="leaderboard-row"><span class="leaderboard-rank">#${String(index+1).padStart(2,"0")}</span><div class="leaderboard-meta"><span class="leaderboard-date">${dateText}</span><span class="leaderboard-detail">${detail}</span></div><strong class="leaderboard-score">${String(entry.score).padStart(4,"0")}</strong></div>`;
 }).join("");
}
function openLeaderboard(){renderLeaderboard();document.getElementById("leaderboard-screen").hidden=false;}
function closeLeaderboard(){document.getElementById("leaderboard-screen").hidden=true;}
