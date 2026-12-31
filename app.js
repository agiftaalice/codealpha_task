const $ = (id) => document.getElementById(id);
const DB_KEY = "fittrack_users_v1";
const SESSION_KEY = "fittrack_session_v1";
let currentUser = null;
let authMode = "login";
const quotes = [
  "You showed up today. That's already a victory.",
  "Small steps every day add up to big changes.",
  "Your pace is perfect. Keep moving forward.",
  "Rest, reset and begin again. Progress is not a straight line.",
  "Celebrate what your body can do, not only how it looks.",
  "A little movement is always better than none."
];
const challenges = [
  ["Take a 10-minute walk","A short walk is a lovely way to reset."],
  ["Stretch for 5 minutes","Give your body a little care and attention."],
  ["Drink 2 glasses of water","A simple hydration habit to build today."],
  ["Take the stairs once","Choose a small opportunity to move."],
  ["Do 10 gentle squats","Move at a comfortable pace and focus on form."],
  ["Enjoy a screen-free walk","Step outside and notice the world around you."]
];
const stages = [
  {name:"A little seedling",emoji:"🌱",need:0,desc:"Your journey begins with one small step."},
  {name:"Growing sprout",emoji:"🌿",need:3,desc:"Your healthy habits are starting to take root."},
  {name:"Fresh little plant",emoji:"🪴",need:7,desc:"Look at you go. Your consistency is growing."},
  {name:"Blooming beauty",emoji:"🌷",need:14,desc:"Your effort is blooming into a beautiful habit."},
  {name:"Strong and thriving",emoji:"🌳",need:25,desc:"A strong routine, grown one day at a time."}
];
const today = () => new Date().toISOString().slice(0,10);
const dateLabel = (d) => new Date(d+"T12:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
const readUsers = () => { try{return JSON.parse(localStorage.getItem(DB_KEY))||{}}catch{return {}} };
const saveUsers = (users) => localStorage.setItem(DB_KEY,JSON.stringify(users));
const userData = () => currentUser ? readUsers()[currentUser.email] : null;
const updateUser = (patch) => { const users=readUsers(); users[currentUser.email]={...users[currentUser.email],...patch}; saveUsers(users); };
const activities = () => userData()?.activities || [];
const wellness = () => userData()?.wellness || {};
function setAuthMode(mode){
  authMode=mode; $("loginTab").classList.toggle("active",mode==="login"); $("registerTab").classList.toggle("active",mode==="register");
  $("nameLabel").classList.toggle("hidden",mode!=="register");
  $("authTitle").textContent=mode==="login"?"Welcome back":"Create your account";
  $("authSubtitle").textContent=mode==="login"?"Sign in to continue your wellness journey.":"Start building healthier habits today.";
  $("authSubmit").innerHTML=(mode==="login"?"Log in":"Create account")+" <span>→</span>";
  $("authMessage").textContent="";
}
$("loginTab").onclick=()=>setAuthMode("login");
$("registerTab").onclick=()=>setAuthMode("register");
$("authForm").addEventListener("submit",e=>{
  e.preventDefault(); const email=$("emailInput").value.trim().toLowerCase(),password=$("passwordInput").value,name=$("nameInput").value.trim();
  const users=readUsers();
  if(authMode==="register"){
    if(!name){$("authMessage").textContent="Please enter your name.";return}
    if(users[email]){$("authMessage").textContent="An account with this email already exists.";return}
    users[email]={name,password,activities:[],wellness:{},challengeDate:"",challengeDone:false,createdAt:today()}; saveUsers(users);
  }else{
    if(!users[email]||users[email].password!==password){$("authMessage").textContent="Email or password is incorrect.";return}
  }
  currentUser={email}; localStorage.setItem(SESSION_KEY,email); showApp();
});
function showApp(){
  const u=userData(); if(!u)return;
  $("authScreen").classList.add("hidden"); $("appScreen").classList.remove("hidden");
  $("sideName").textContent=u.name; $("sideAvatar").textContent=u.name.charAt(0).toUpperCase(); $("topAvatar").textContent=u.name.charAt(0).toUpperCase();
  $("pageTitle").textContent=`Good day, ${u.name.split(" ")[0]} 👋`;
  $("dateText").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
  $("todayDateSmall").textContent=dateLabel(today()); $("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"long"}).toUpperCase();
  $("activityDate").value=today(); renderAll();
}
$("logoutBtn").onclick=()=>{localStorage.removeItem(SESSION_KEY);currentUser=null;$("appScreen").classList.add("hidden");$("authScreen").classList.remove("hidden");$("passwordInput").value="";};
document.querySelectorAll(".nav-link").forEach(btn=>btn.addEventListener("click",()=>navigate(btn.dataset.view)));
document.querySelectorAll("[data-go]").forEach(btn=>btn.addEventListener("click",()=>navigate(btn.dataset.go)));
function navigate(view){
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active")); $("view-"+view).classList.add("active");
  document.querySelectorAll(".nav-link").forEach(n=>n.classList.toggle("active",n.dataset.view===view));
  const titles={overview:`Good day, ${userData().name.split(" ")[0]} 👋`,activities:"Activity tracker",garden:"My fitness garden 🌱",wellness:"Wellness check-in",progress:"Your progress"};
  $("pageTitle").textContent=titles[view]||"FitTrack"; window.scrollTo({top:0,behavior:"smooth"});
}
function dayActivities(date){return activities().filter(a=>a.date===date)}
function totals(date=today()){return dayActivities(date).reduce((t,a)=>({cal:t.cal+Number(a.calories),min:t.min+Number(a.duration)}),{cal:0,min:0})}
function weekDates(){const now=new Date();const day=(now.getDay()+6)%7;const monday=new Date(now);monday.setDate(now.getDate()-day);return Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);return d.toISOString().slice(0,10)})}
function renderChart(target,vals){const max=Math.max(...vals,1);$(target).innerHTML=vals.map((v,i)=>`<div class="bar-wrap"><div class="bar" style="height:${Math.max(3,v/max*100)}%"><span>${v||""}</span></div></div>`).join("")}
function getGardenStage(){const n=activities().length;let stage=stages[0];stages.forEach(s=>{if(n>=s.need)stage=s});return {stage,n,index:stages.indexOf(stage)}}
function renderGarden(){
  const {stage,n,index}=getGardenStage(),next=stages[index+1],progress=next?Math.min(100,((n-stage.need)/(next.need-stage.need))*100):100,remaining=next?Math.max(0,next.need-n):0;
  $("gardenVisual").textContent=stage.emoji;$("gardenBig").textContent=stage.emoji;$("gardenTitle").textContent=stage.name;$("gardenStage").textContent=stage.name;$("gardenDescription").textContent=stage.desc;$("gardenLong").textContent=stage.desc;
  $("gardenLevel").textContent=`Level ${index+1}`;$("gardenBar").style.width=progress+"%";$("gardenBarBig").style.width=progress+"%";
  const p=next?`${n} / ${next.need} activities · ${remaining} to next stage`:"Your garden is thriving!";$("gardenProgress").textContent=p;$("gardenProgressBig").textContent=p;
  $("gardenStages").innerHTML=stages.map((s,i)=>`<div class="stage-card ${i<=index?"unlocked":""}"><div>${s.emoji}</div><b>${s.name}</b><small>${s.need} activities</small></div>`).join("");
}
function renderActivities(){
  const list=[...activities()].sort((a,b)=>b.createdAt.localeCompare(a.createdAt));$("activityCount").textContent=`${list.length} ${list.length===1?"entry":"entries"}`;
  const html=list.map(a=>`<div class="history-row"><div class="activity-emoji">${emojiFor(a.type)}</div><div class="activity-info"><b>${escapeHtml(a.type)}</b><small>${dateLabel(a.date)} · ${a.duration} min</small></div><span class="activity-cal">${a.calories} kcal</span><button class="delete-btn" data-delete="${a.id}" aria-label="Delete activity">Delete</button></div>`).join("");
  $("activityHistory").innerHTML=html||'<div class="empty-state">No activities logged yet. Add your first one!</div>';
  $("recentActivities").innerHTML=list.slice(0,3).map(a=>`<div class="activity-row"><div class="activity-emoji">${emojiFor(a.type)}</div><div class="activity-info"><b>${escapeHtml(a.type)}</b><small>${a.duration} minutes · ${dateLabel(a.date)}</small></div><span class="activity-cal">${a.calories} kcal</span></div>`).join("")||'<div class="empty-state">Your activities will appear here.</div>';
  document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("Delete this activity?")){updateUser({activities:activities().filter(a=>a.id!==b.dataset.delete)});renderAll()}});
}
function emojiFor(type){return ({Walking:"🚶",Running:"🏃",Cycling:"🚴","Strength training":"🏋️",Yoga:"🧘",Dance:"💃",Swimming:"🏊",Other:"✨"})[type]||"🏃"}
function renderChallenge(){
  const u=userData();if(u.challengeDate!==today()){const pick=challenges[Math.floor((new Date().getDate()+new Date().getMonth())%challenges.length)];updateUser({challengeDate:today(),challengeDone:false,challenge:pick})}
  const data=userData(),c=data.challenge||challenges[0];$("challengeCard").innerHTML=`<b>${escapeHtml(c[0])}</b><p>${escapeHtml(c[1])}</p><button class="outline-btn" id="completeChallenge" ${data.challengeDone?"disabled":""}>${data.challengeDone?"✓ Completed":"Mark as complete"}</button>`;
  $("completeChallenge").onclick=()=>{updateUser({challengeDone:true});renderChallenge()};
}
function renderWellness(){
  const w=wellness()[today()];$("waterValue").innerHTML=`${w?.water||0} <i>ml</i>`;$("waterBar").style.width=Math.min(100,(w?.water||0)/2000*100)+"%";
  if(w){$("wellnessSummary").innerHTML=[["Water",`${w.water} ml`],["Weight",w.weight?`${w.weight} kg`:"Not recorded"],["Waist",w.waist?`${w.waist} cm`:"Not recorded"],["Sleep",w.sleep?`${w.sleep} hours`:"Not recorded"],["Energy",w.energy],["Mood",w.mood]].map(([k,v])=>`<div class="wellness-item"><span>${k}</span><b>${escapeHtml(String(v))}</b></div>`).join("")}
  else $("wellnessSummary").innerHTML='<div class="empty-state">Save your wellness check-in to see your daily notes.</div>';
}
function renderProgress(){
  const all=activities(),sum=all.reduce((t,a)=>({min:t.min+Number(a.duration),cal:t.cal+Number(a.calories)}),{min:0,cal:0}),days=new Set(all.map(a=>a.date));
  $("totalWorkouts").textContent=all.length;$("totalMinutes").textContent=sum.min;$("totalCalories").textContent=sum.cal;$("activeDays").textContent=days.size;
  const dates=weekDates(),vals=dates.map(d=>totals(d).cal);renderChart("progressChart",vals);
  const items=[["👟","First activity",all.length>=1],["🔥","Burn 500 calories",sum.cal>=500],["⏱","Move for 60 minutes",sum.min>=60],["🌱","Log 7 activities",all.length>=7],["📅","Be active on 5 days",days.size>=5]];
  $("milestoneList").innerHTML=items.map(([ic,label,done])=>`<div class="milestone-line"><span>${ic}</span><div><b>${label}</b><small>${done?"Completed — well done!":"Keep going, you've got this."}</small></div></div>`).join("");
}
function renderOverview(){
  const t=totals(),steps=dayActivities(today()).reduce((s,a)=>s+Number(a.steps||0),0);
  $("stepsValue").textContent=steps.toLocaleString();$("stepsGoalText").textContent=steps.toLocaleString();$("stepsBar").style.width=Math.min(100,steps/8000*100)+"%";
  $("caloriesValue").innerHTML=`${t.cal} <i>kcal</i>`;$("caloriesBar").style.width=Math.min(100,t.cal/400*100)+"%";
  $("minutesValue").innerHTML=`${t.min} <i>min</i>`;$("minutesBar").style.width=Math.min(100,t.min/30*100)+"%";
  const w=wellness()[today()];$("waterValue").innerHTML=`${w?.water||0} <i>ml</i>`;$("waterBar").style.width=Math.min(100,(w?.water||0)/2000*100)+"%";
  const dates=weekDates();renderChart("weeklyChart",dates.map(d=>totals(d).cal));
  $("dailyQuote").textContent=quotes[new Date().getDate()%quotes.length];renderGarden();renderChallenge();renderActivities();
}
function renderAll(){renderOverview();renderWellness();renderProgress()}
$("activityForm").addEventListener("submit",e=>{
  e.preventDefault();const type=$("exerciseType").value,duration=Number($("exerciseDuration").value),calories=Number($("exerciseCalories").value),date=$("activityDate").value;
  if(!date||duration<1||calories<0){$("activityMessage").textContent="Please enter valid activity details.";return}
  const list=activities();list.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),type,duration,calories,date,createdAt:new Date().toISOString()});updateUser({activities:list});
  $("activityForm").reset();$("activityDate").value=today();$("activityMessage").textContent="Activity saved. Your garden just grew a little! 🌱";renderAll();
});
$("wellnessForm").addEventListener("submit",e=>{
  e.preventDefault();const old=wellness(),entry={water:Number($("waterInput").value)||0,weight:$("weightInput").value?Number($("weightInput").value):null,waist:$("waistInput").value?Number($("waistInput").value):null,sleep:$("sleepInput").value?Number($("sleepInput").value):null,energy:$("energyInput").value,mood:$("moodInput").value};
  updateUser({wellness:{...old,[today()]:entry}});$("wellnessMessage").textContent="Your check-in has been saved. Take care of yourself!";renderAll();
});
$("newQuote").onclick=()=>{$("motivationText").textContent=quotes[Math.floor(Math.random()*quotes.length)]};
(function init(){const email=localStorage.getItem(SESSION_KEY);if(email&&readUsers()[email]){currentUser={email};showApp()}else setAuthMode("login")})();
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
