const world=document.getElementById("world");
const scene=document.getElementById("lampScene");
const lamp=document.getElementById("lamp");
const shade=document.getElementById("lampShade");
const upper=document.getElementById("upperArm");
const lower=document.getElementById("lowerArm");
const cordButton=document.getElementById("pullSwitch");
const statusText=document.getElementById("lampStatus");
const instruction=document.getElementById("lampInstruction");
let lightOn=true,dragging=false,startY=0,pointerId=null;

function lampPointer(e){
 if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||dragging)return;
 const r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 lamp.style.setProperty("--tiltY",(x*8).toFixed(2)+"deg");
 lamp.style.setProperty("--tiltX",(-y*5).toFixed(2)+"deg");
 shade.style.transform=`rotate(${-13+x*9}deg)`;
 upper.style.transform=`rotate(${25+x*7-y*3}deg)`;
 lower.style.transform=`rotate(${-13+x*4+y*3}deg)`;
}
scene.addEventListener("pointermove",lampPointer,{passive:true});
scene.addEventListener("pointerleave",()=>{lamp.style.setProperty("--tiltY","0deg");lamp.style.setProperty("--tiltX","0deg");shade.style.transform="rotate(-13deg)";upper.style.transform="rotate(25deg)";lower.style.transform="rotate(-13deg)"});

function clickSound(on){
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=new C(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="sine";osc.frequency.setValueAtTime(on?760:470,ctx.currentTime);osc.frequency.exponentialRampToValueAtTime(on?430:260,ctx.currentTime+.045);gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.035,ctx.currentTime+.004);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.065);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.07);osc.onended=()=>ctx.close()}catch(e){}
}
function setLight(on){
 lightOn=on;scene.classList.toggle("off",!on);world.classList.toggle("is-off",!on);
 statusText.textContent=on?"LIGHT IS ON":"LIGHT IS OFF";
 instruction.innerHTML=on?'<span class="instruction-dot"></span><span>PULL THE CORD TO TURN <b>OFF</b></span><span class="instruction-key">↧</span>':'<span class="instruction-dot"></span><span>PULL THE CORD TO TURN <b>ON</b></span><span class="instruction-key">↧</span>';
 cordButton.setAttribute("aria-label",on?"Pull the hanging cord to switch the lamp off":"Pull the hanging cord to switch the lamp on");
 clickSound(on);
}
function pullStart(e){if(e.button!==undefined&&e.button!==0)return;e.preventDefault();dragging=true;startY=e.clientY;pointerId=e.pointerId;scene.classList.add("pulling");cordButton.setPointerCapture?.(e.pointerId)}
function pullMove(e){if(!dragging||e.pointerId!==pointerId)return;const d=Math.max(0,Math.min(48,e.clientY-startY));cordButton.querySelector(".cord").style.height=(87+d)+"px";cordButton.querySelector(".cord-tip").style.top=(82+d)+"px"}
function pullEnd(e){if(!dragging)return;const d=e.clientY-startY;dragging=false;pointerId=null;scene.classList.remove("pulling");cordButton.querySelector(".cord").style.height="";cordButton.querySelector(".cord-tip").style.top="";if(d>17)setLight(!lightOn)}
cordButton.addEventListener("pointerdown",pullStart);cordButton.addEventListener("pointermove",pullMove);cordButton.addEventListener("pointerup",pullEnd);cordButton.addEventListener("pointercancel",pullEnd);
cordButton.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();setLight(!lightOn)}});

const loginTab=document.getElementById("loginTab"),registerTab=document.getElementById("registerTab"),panel=document.querySelector(".auth-panel");
const heading=document.getElementById("heading"),overline=document.getElementById("overline"),description=document.getElementById("description"),submit=document.getElementById("submitLabel"),feedback=document.getElementById("feedback"),password=document.getElementById("password"),confirm=document.getElementById("confirmPassword");
let mode="login";
function setMode(next){mode=next;const signup=next==="register";panel.classList.toggle("register",signup);loginTab.classList.toggle("selected",!signup);registerTab.classList.toggle("selected",signup);loginTab.setAttribute("aria-selected",String(!signup));registerTab.setAttribute("aria-selected",String(signup));heading.textContent=signup?"Create your space.":"Welcome back.";overline.textContent=signup?"A NEW PLACE TO BEGIN":"A PLACE TO RETURN TO";description.textContent=signup?"Set up your account and make this space yours.":"Sign in to pick up right where you left off.";submit.textContent=signup?"Create Account":"Sign In";password.autocomplete=signup?"new-password":"current-password";confirm.required=signup;confirm.value="";feedback.textContent=""}
loginTab.addEventListener("click",()=>setMode("login"));registerTab.addEventListener("click",()=>setMode("register"));
document.getElementById("reveal").addEventListener("click",()=>{const show=password.type==="password";password.type=show?"text":"password";confirm.type=show?"text":"password";document.getElementById("reveal").setAttribute("aria-label",show?"Hide password":"Show password")});
document.getElementById("forgot").addEventListener("click",()=>feedback.textContent="Password recovery will be available when account services are connected.");
document.getElementById("accountForm").addEventListener("submit",e=>{e.preventDefault();feedback.textContent="";if(mode==="register"&&password.value!==confirm.value){feedback.textContent="Passwords do not match. Please try again.";confirm.focus();return}feedback.textContent="This is a front-end preview. Connect authentication to enable real accounts."});
document.querySelectorAll(".providers button").forEach(b=>b.addEventListener("click",()=>feedback.textContent="Social sign-in can be enabled when authentication is connected."));
