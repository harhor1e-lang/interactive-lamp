(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const room = $("#room");
  const scene = $("#lampScene");
  const lamp = $("#lamp");
  const cordGroup = $("#cordGroup");
  const cordLine = $("#cordLine");
  const cordHandle = $("#cordHandle");
  const pullTarget = $("#pullTarget");
  const cordTouch = $("#cordTouch");
  const lampState = $("#lampState");
  const pullHint = $("#pullHint");
  const card = $(".card");
  const form = $("#accountForm");
  const message = $("#message");
  const password = $("#password");
  const confirmPassword = $("#confirm");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!room || !scene || !lamp || !cordGroup || !cordLine || !cordHandle) return;

  let isOn = true;
  let pointerId = null;
  let startY = 0;
  let currentPull = 0;
  let audioContext = null;
  let ambientFrame = 0;
  let isDragging = false;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function playSwitchSound(turningOn) {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioContext) audioContext = new AudioContextClass();
      if (audioContext.state === "suspended") audioContext.resume();

      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(turningOn ? 520 : 390, now);
      oscillator.frequency.exponentialRampToValueAtTime(turningOn ? 780 : 245, now + 0.035);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.12);
      oscillator.onended = () => oscillator.disconnect();
    } catch (error) {
      // Audio is optional; the lamp interaction must work even if audio is blocked.
    }
  }

  function animateCordReturn() {
    cordLine.style.transition = "transform 420ms cubic-bezier(.18,.78,.2,1)";
    cordHandle.style.transition = "transform 420ms cubic-bezier(.18,.78,.2,1)";
    cordLine.setAttribute("transform", "translate(0 0)");
    cordHandle.setAttribute("transform", "translate(0 0)");
    window.setTimeout(() => {
      cordLine.removeAttribute("transform");
      cordHandle.removeAttribute("transform");
      cordLine.style.transition = "";
      cordHandle.style.transition = "";
    }, 440);
  }

  function setPower(nextState) {
    if (isOn === nextState) return;
    isOn = nextState;
    scene.classList.toggle("off", !isOn);
    room.classList.toggle("off", !isOn);
    lampState.textContent = isOn ? "THE LIGHT IS ON" : "THE LIGHT IS OFF";
    pullHint.innerHTML = isOn
      ? 'TAP OR PULL THE CORD TO TURN <b>OFF</b> &nbsp; ↓'
      : 'TAP OR PULL THE CORD TO TURN <b>ON</b> &nbsp; ↓';
    pullTarget.setAttribute("aria-label", isOn ? "Pull the cord to turn the light off" : "Pull the cord to turn the light on");
    cordTouch.setAttribute("aria-label", isOn ? "Tap or pull to turn the light off" : "Tap or pull to turn the light on");
    playSwitchSound(isOn);
  }

  function beginPull(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (pointerId !== null) return;
    event.preventDefault();
    pointerId = event.pointerId;
    startY = event.clientY;
    currentPull = 0;
    isDragging = false;
    cordGroup.classList.add("is-grabbed");
    scene.classList.add("pulling");
    try {
      cordGroup.setPointerCapture(event.pointerId);
    } catch (error) {
      // Pointer capture is not available in a few embedded browsers.
    }
  }

  function movePull(event) {
    if (pointerId !== event.pointerId) return;
    const delta = clamp(event.clientY - startY, 0, 76);
    currentPull = delta;
    if (delta > 3) isDragging = true;
    cordLine.setAttribute("transform", `translate(0 ${delta})`);
    cordHandle.setAttribute("transform", `translate(0 ${delta})`);
  }

  function endPull(event) {
    if (pointerId !== event.pointerId) return;
    const distance = currentPull;
    const wasDragging = isDragging;
    pointerId = null;
    currentPull = 0;
    isDragging = false;
    scene.classList.remove("pulling");
    cordGroup.classList.remove("is-grabbed");

    if (event.type === "pointerup") {
      // A deliberate downward pull toggles the lamp; a short tap on the knob does too.
      if (distance >= 14 || (!wasDragging && distance < 8)) setPower(!isOn);
    }
    animateCordReturn();
  }

  cordGroup.addEventListener("pointerdown", beginPull);
  cordGroup.addEventListener("pointermove", movePull);
  cordGroup.addEventListener("pointerup", endPull);
  cordGroup.addEventListener("pointercancel", endPull);
  cordGroup.addEventListener("lostpointercapture", () => {
    if (pointerId !== null) {
      pointerId = null;
      scene.classList.remove("pulling");
      cordGroup.classList.remove("is-grabbed");
      animateCordReturn();
    }
  });

  [pullTarget, cordTouch].forEach((element) => {
    element.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setPower(!isOn);
      }
    });
  });

  // A restrained parallax makes the lamp feel dimensional without fighting touch input.
  scene.addEventListener("pointermove", (event) => {
    if (reducedMotion || pointerId !== null || event.pointerType === "touch") return;
    const bounds = scene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    lamp.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 3}deg)`;
  });
  scene.addEventListener("pointerleave", () => {
    lamp.style.transform = "";
  });

  // Sign-in / sign-up presentation. Real accounts need a configured auth service.
  const loginTab = $("#loginTab");
  const signupTab = $("#signupTab");
  const title = $("#title");
  const kicker = $("#kicker");
  const subtitle = $("#subtitle");
  const submitText = $("#submitText");
  const forgot = $("#forgot");
  const reveal = $("#reveal");
  let mode = "login";

  function setMode(nextMode) {
    mode = nextMode;
    const creating = mode === "signup";
    card.classList.toggle("signup", creating);
    loginTab.classList.toggle("active", !creating);
    signupTab.classList.toggle("active", creating);
    title.innerHTML = creating ? 'Create account<span>.</span>' : 'Sign in<span>.</span>';
    kicker.textContent = creating ? "A FRESH PAGE, JUST FOR YOU" : "GOOD TO HAVE YOU BACK";
    subtitle.textContent = creating ? "A little space to make your own." : "A familiar place, just where you left it.";
    submitText.textContent = creating ? "Create account" : "Sign in";
    password.autocomplete = creating ? "new-password" : "current-password";
    confirmPassword.required = creating;
    confirmPassword.value = "";
    message.textContent = "";
  }

  loginTab.addEventListener("click", () => setMode("login"));
  signupTab.addEventListener("click", () => setMode("signup"));

  reveal.addEventListener("click", () => {
    const show = password.type === "password";
    password.type = show ? "text" : "password";
    confirmPassword.type = show ? "text" : "password";
    reveal.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });

  forgot.addEventListener("click", () => {
    message.textContent = "Password recovery will be available when account services are connected.";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    message.textContent = "";
    if (!form.reportValidity()) return;
    if (mode === "signup" && password.value !== confirmPassword.value) {
      message.textContent = "Those passwords do not match. Please try again.";
      confirmPassword.focus();
      return;
    }
    if (password.value.length < 8) {
      message.textContent = "Please use a password with at least 8 characters.";
      password.focus();
      return;
    }
    message.textContent = "Preview mode: connect an authentication service to create and access real accounts.";
  });

  document.querySelectorAll("[data-provider]").forEach((button) => {
    button.addEventListener("click", () => {
      message.textContent = `${button.dataset.provider} sign-in needs an authentication provider.`;
    });
  });

  // Start with the lamp visibly on and keep the accessible labels in sync.
  scene.classList.remove("off");
  room.classList.remove("off");
  lampState.textContent = "THE LIGHT IS ON";
  pullHint.innerHTML = 'TAP OR PULL THE CORD TO TURN <b>OFF</b> &nbsp; ↓';
})();
