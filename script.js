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