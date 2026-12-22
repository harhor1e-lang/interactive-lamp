const scene = document.getElementById("scene");
const lamp = document.getElementById("lamp");
const head = document.getElementById("lampHead");
const upperArm = document.getElementById("upperArm");
const lowerArm = document.getElementById("lowerArm");
const card = document.querySelector(".auth-card");
const signInTab = document.getElementById("signInTab");
const signUpTab = document.getElementById("signUpTab");
const tabLine = document.getElementById("tabLine");
const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");
const submitText = document.getElementById("submitText");
const formMessage = document.getElementById("formMessage");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
let mode = "signin";
let pointer = {x:0,y:0};

function moveLamp(event){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = scene.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  pointer = {x,y};
  lamp.style.setProperty("--lamp-y", (x*9).toFixed(2)+"deg");
  lamp.style.setProperty("--lamp-x", (-y*7).toFixed(2)+"deg");
  head.style.transform = `rotate(${-11+x*10}deg)`;
  upperArm.style.transform = `rotate(${24+x*8-y*4}deg)`;
  lowerArm.style.transform = `rotate(${-13+x*5+y*4}deg)`;
}
scene.addEventListener("pointermove", moveLamp, {passive:true});
scene.addEventListener("pointerleave",()=>{
  lamp.style.setProperty("--lamp-y","0deg");
  lamp.style.setProperty("--lamp-x","0deg");
  head.style.transform="rotate(-11deg)";
  upperArm.style.transform="rotate(24deg)";
  lowerArm.style.transform="rotate(-13deg)";
});

function setMode(next){
  mode = next;
  const signup = mode === "signup";
  card.classList.toggle("is-signup",signup);
  signInTab.classList.toggle("active",!signup);
  signUpTab.classList.toggle("active",signup);
  signInTab.setAttribute("aria-selected",String(!signup));
  signUpTab.setAttribute("aria-selected",String(signup));
  tabLine.style.transform = signup ? "translateX(67px)" : "translateX(0)";
  formTitle.textContent = signup ? "Sign Up" : "Sign In";
  formSubtitle.textContent = signup ? "Create an account and make this space yours." : "Enter your details to continue your journey.";
  submitText.textContent = signup ? "Create Account" : "Sign In";
  password.autocomplete = signup ? "new-password" : "current-password";
  confirmPassword.required = signup;
  confirmPassword.value = "";
  formMessage.textContent = "";
}
signInTab.addEventListener("click",()=>setMode("signin"));
signUpTab.addEventListener("click",()=>setMode("signup"));

document.getElementById("showPassword").addEventListener("click",()=>{
  const visible = password.type === "password";
  password.type = visible ? "text" : "password";
  confirmPassword.type = visible ? "text" : "password";
  document.getElementById("showPassword").setAttribute("aria-label",visible?"Hide password":"Show password");
});

document.getElementById("forgotBtn").addEventListener("click",()=>{
  formMessage.textContent = "Password recovery will be available when authentication is connected.";
});

document.getElementById("authForm").addEventListener("submit",event=>{
  event.preventDefault();
  formMessage.textContent = "";
  if(mode === "signup" && password.value !== confirmPassword.value){
    formMessage.textContent = "Passwords do not match. Please check and try again.";
    confirmPassword.focus();
    return;
  }
  formMessage.textContent = "The visual prototype is ready. Connect an authentication service to enable accounts.";
});

document.querySelectorAll(".socials button").forEach(button=>{
  button.addEventListener("click",()=>{
    formMessage.textContent = "Social sign-in can be connected when authentication is added.";
  });
});

// Pulling the hanging cord toggles the lamp's power.
const lampArea = document.getElementById("lampArea");
const pullCord = document.getElementById("pullCord");
let lampIsOn = true;
let pullStartY = null;
let isPulling = false;

function setLampPower(isOn){
  lampIsOn = isOn;
  lampArea.classList.toggle("is-off",!isOn);
  scene.classList.toggle("lamp-off",!isOn);
  scene.classList.toggle("lamp-on",isOn);
  pullCord.setAttribute("aria-label",isOn
    ? "Pull the cord to switch the lamp off"
    : "Pull the cord to switch the lamp on");
  if(isOn) playSwitchClick(880); else playSwitchClick(520);
}

function playSwitchClick(frequency){
  try{
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if(!AudioContext) return;
    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency,audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(frequency*.55,audio.currentTime+.035);
    gain.gain.setValueAtTime(.0001,audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.045,audio.currentTime+.004);
    gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.055);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime+.06);
    oscillator.onended=()=>audio.close();
  }catch(error){}
}

function beginPull(event){
  if(event.button !== undefined && event.button !== 0) return;
  event.preventDefault();
  isPulling=true;
  pullStartY=event.clientY;
  lampArea.classList.add("is-pulling");
  pullCord.setPointerCapture?.(event.pointerId);
}
function movePull(event){
  if(!isPulling) return;
  const distance=Math.max(0,Math.min(42,event.clientY-pullStartY));
  const line=pullCord.querySelector(".cord-line");
  const handle=pullCord.querySelector(".cord-handle");
  line.style.height=(68+distance)+"px";
  handle.style.top=(62+distance)+"px";
}
function endPull(event){
  if(!isPulling) return;
  const distance=event.clientY-pullStartY;
  isPulling=false;
  pullStartY=null;
  lampArea.classList.remove("is-pulling");
  pullCord.querySelector(".cord-line").style.height="";
  pullCord.querySelector(".cord-handle").style.top="";
  if(distance>18) setLampPower(!lampIsOn);
}
pullCord.addEventListener("pointerdown",beginPull);
pullCord.addEventListener("pointermove",movePull);
pullCord.addEventListener("pointerup",endPull);
pullCord.addEventListener("pointercancel",endPull);
pullCord.addEventListener("click",event=>event.preventDefault());
pullCord.addEventListener("keydown",event=>{
  if(event.key==="Enter" || event.key===" "){
    event.preventDefault();
    setLampPower(!lampIsOn);
  }
});
