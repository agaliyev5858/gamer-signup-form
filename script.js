const form = document.getElementById('signup-form');
const callsignInput = document.getElementById('callsign');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirm-password');
const termsInput = document.getElementById('terms');

const errorCallsign = document.getElementById('error-callsign');
const errorEmail = document.getElementById('error-email');
const errorPassword = document.getElementById('error-password');
const errorConfirm = document.getElementById('error-confirm');
const errorTerms = document.getElementById('error-terms');

const statusCallsign = document.getElementById('status-callsign');
const statusEmail = document.getElementById('status-email');
const statusPassword = document.getElementById('status-password');
const statusConfirm = document.getElementById('status-confirm');
const statusTerms = document.getElementById('status-terms');

const readyCountEl = document.getElementById('ready-count');
const callsignDisplayEl = document.getElementById('callsign-display');

const strengthBars = document.querySelectorAll('.strength-bars .bar');
const strengthText = document.getElementById('strength-text');

const toggleButtons = document.querySelectorAll('.toggle-pass');
const submitBtn = document.getElementById('submit-btn');
const formView = document.getElementById('form-view');
const successView = document.getElementById('success-view');
const finalCallsign = document.getElementById('final-callsign');
const resetBtn = document.getElementById('reset-btn');

const state = {
  callsign: false,
  email: false,
  password: false,
  confirm: false,
  terms: false
};

function updateReadout() {
  const readyCount = Object.values(state).filter(Boolean).length;
  readyCountEl.textContent = `[${readyCount}]/5 ready`;
}

function setStatus(badgeEl, text, type) {
  badgeEl.textContent = text;
  badgeEl.className = 'status-badge';
  if (type === 'ok') badgeEl.classList.add('ok');
  if (type === 'error') badgeEl.classList.add('error');
}

function setFieldError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  if (message) {
    inputEl.classList.add('input-error');
  } else {
    inputEl.classList.remove('input-error');
  }
}

function validateCallsign(showError = true) {
  const val = callsignInput.value.trim();
  const validRegex = /^[a-zA-Z0-9_-]+$/;

  if (val.length === 0) {
    state.callsign = false;
    callsignDisplayEl.textContent = 'Unassigned';
    if (showError) {
      setFieldError(callsignInput, errorCallsign, 'Enter a callsign');
      setStatus(statusCallsign, 'Missing', 'error');
    } else {
      setFieldError(callsignInput, errorCallsign, '');
      setStatus(statusCallsign, 'Pending', '');
    }
  } else if (val.length < 3) {
    state.callsign = false;
    callsignDisplayEl.textContent = 'Unassigned';
    setFieldError(callsignInput, errorCallsign, 'Use at least 3 characters');
    setStatus(statusCallsign, 'Too short', 'error');
  } else if (val.length > 20) {
    state.callsign = false;
    callsignDisplayEl.textContent = 'Unassigned';
    setFieldError(callsignInput, errorCallsign, 'Use 20 characters or fewer');
    setStatus(statusCallsign, 'Too long', 'error');
  } else if (!validRegex.test(val)) {
    state.callsign = false;
    callsignDisplayEl.textContent = 'Unassigned';
    setFieldError(callsignInput, errorCallsign, 'Use letters, numbers, _ or - only');
    setStatus(statusCallsign, 'Bad character', 'error');
  } else {
    state.callsign = true;
    callsignDisplayEl.textContent = val;
    setFieldError(callsignInput, errorCallsign, '');
    setStatus(statusCallsign, 'OK', 'ok');
  }

  updateReadout();
  return state.callsign;
}

function validateEmail(showError = true) {
  const val = emailInput.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (val.length === 0) {
    state.email = false;
    if (showError) {
      setFieldError(emailInput, errorEmail, 'Enter your email');
      setStatus(statusEmail, 'Missing', 'error');
    } else {
      setFieldError(emailInput, errorEmail, '');
      setStatus(statusEmail, 'Pending', '');
    }
  } else if (!emailRegex.test(val)) {
    state.email = false;
    setFieldError(emailInput, errorEmail, 'Enter a valid email, like you@example.com');
    setStatus(statusEmail, 'Malformed', 'error');
  } else {
    state.email = true;
    setFieldError(emailInput, errorEmail, '');
    setStatus(statusEmail, 'OK', 'ok');
  }

  updateReadout();
  return state.email;
}

function updatePasswordStrength(val) {
  strengthBars.forEach(bar => {
    bar.className = 'bar';
  });

  if (!val) {
    strengthText.textContent = '';
    return;
  }

  let score = 0;
  if (val.length >= 8) score++;
  if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;

  if (val.length < 8) score = 1;

  const levels = [
    { label: 'Weak', cls: 'weak', count: 1 },
    { label: 'Fair', cls: 'fair', count: 2 },
    { label: 'Good', cls: 'good', count: 3 },
    { label: 'Strong', cls: 'strong', count: 4 }
  ];

  const current = levels[Math.max(0, score - 1)];
  strengthText.textContent = current.label;

  for (let i = 0; i < current.count; i++) {
    strengthBars[i].classList.add(current.cls);
  }
}

function validatePassword(showError = true) {
  const val = passwordInput.value;
  updatePasswordStrength(val);

  if (val.length === 0) {
    state.password = false;
    if (showError) {
      setFieldError(passwordInput, errorPassword, 'Enter a password');
      setStatus(statusPassword, 'Missing', 'error');
    } else {
      setFieldError(passwordInput, errorPassword, '');
      setStatus(statusPassword, 'Pending', '');
    }
  } else if (val.length < 8) {
    state.password = false;
    setFieldError(passwordInput, errorPassword, 'Use at least 8 characters');
    setStatus(statusPassword, 'Too short', 'error');
  } else {
    state.password = true;
    setFieldError(passwordInput, errorPassword, '');
    setStatus(statusPassword, 'OK', 'ok');
  }

  if (confirmInput.value.length > 0) {
    validateConfirm(true);
  }

  updateReadout();
  return state.password;
}

function validateConfirm(showError = true) {
  const val = confirmInput.value;
  const passVal = passwordInput.value;

  if (val.length === 0) {
    state.confirm = false;
    if (showError) {
      setFieldError(confirmInput, errorConfirm, 'Confirm your password');
      setStatus(statusConfirm, 'Missing', 'error');
    } else {
      setFieldError(confirmInput, errorConfirm, '');
      setStatus(statusConfirm, 'Pending', '');
    }
  } else if (val !== passVal) {
    state.confirm = false;
    setFieldError(confirmInput, errorConfirm, "Passwords don't match");
    setStatus(statusConfirm, 'Mismatch', 'error');
  } else {
    state.confirm = true;
    setFieldError(confirmInput, errorConfirm, '');
    setStatus(statusConfirm, 'OK', 'ok');
  }

  updateReadout();
  return state.confirm;
}

function validateTerms(showError = true) {
  if (!termsInput.checked) {
    state.terms = false;
    if (showError) {
      errorTerms.textContent = 'Accept the terms to continue';
      setStatus(statusTerms, 'Required', 'error');
    } else {
      errorTerms.textContent = '';
      setStatus(statusTerms, 'Required', '');
    }
  } else {
    state.terms = true;
    errorTerms.textContent = '';
    setStatus(statusTerms, 'OK', 'ok');
  }

  updateReadout();
  return state.terms;
}

callsignInput.addEventListener('input', () => validateCallsign(false));
callsignInput.addEventListener('blur', () => validateCallsign(true));

emailInput.addEventListener('input', () => validateEmail(false));
emailInput.addEventListener('blur', () => validateEmail(true));

passwordInput.addEventListener('input', () => validatePassword(false));
passwordInput.addEventListener('blur', () => validatePassword(true));

confirmInput.addEventListener('input', () => validateConfirm(false));
confirmInput.addEventListener('blur', () => validateConfirm(true));

termsInput.addEventListener('change', () => validateTerms(true));

toggleButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('data-target');
    const targetInput = document.getElementById(targetId);
    if (targetInput.type === 'password') {
      targetInput.type = 'text';
      btn.textContent = 'Hide';
    } else {
      targetInput.type = 'password';
      btn.textContent = 'Show';
    }
  });
});

form.addEventListener('submit', e => {
  e.preventDefault();

  const isCallsignValid = validateCallsign(true);
  const isEmailValid = validateEmail(true);
  const isPasswordValid = validatePassword(true);
  const isConfirmValid = validateConfirm(true);
  const isTermsValid = validateTerms(true);

  if (isCallsignValid && isEmailValid && isPasswordValid && isConfirmValid && isTermsValid) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Transmitting_';

    setTimeout(() => {
      readyCountEl.textContent = 'Provisioned';
      finalCallsign.textContent = callsignInput.value.trim();
      formView.classList.add('hidden');
      successView.classList.remove('hidden');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Initialize account';
    }, 900);
  }
});

resetBtn.addEventListener('click', () => {
  form.reset();
  Object.keys(state).forEach(key => {
    state[key] = false;
  });
  updateReadout();
  callsignDisplayEl.textContent = 'Unassigned';
  setStatus(statusCallsign, 'Pending', '');
  setStatus(statusEmail, 'Pending', '');
  setStatus(statusPassword, 'Pending', '');
  setStatus(statusConfirm, 'Pending', '');
  setStatus(statusTerms, 'Required', '');
  updatePasswordStrength('');
  successView.classList.add('hidden');
  formView.classList.remove('hidden');
});