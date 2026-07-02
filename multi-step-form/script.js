let currentStep = 1;
const totalSteps = 4;

const stepTitles = ['Personal Info', 'Address Details', 'Account Setup', 'Review & Submit'];

// Load autosaved data on page load
window.addEventListener('load', function() {
  loadAutosave();
  updateUI();
});

// Autosave on every input
document.querySelectorAll('input').forEach(function(input) {
  input.addEventListener('input', autosave);
});

// Move to next step
function nextStep() {
  if (!validateStep(currentStep)) return;
  if (currentStep < totalSteps) {
    currentStep++;
    updateUI();
  }
}

// Move to previous step
function prevStep() {
  if (currentStep > 1) {
    currentStep--;
    updateUI();
  }
}

// Update everything on screen
function updateUI() {
  // Show correct step
  document.querySelectorAll('.step').forEach(function(step, index) {
    step.classList.toggle('active', index + 1 === currentStep);
  });

  // Update progress bar
  const percent = (currentStep / totalSteps) * 100;
  document.getElementById('progressFill').style.width = percent + '%';

  // Update dots
  for (let i = 1; i <= totalSteps; i++) {
    const dot = document.getElementById('dot' + i);
    dot.classList.remove('active', 'done');
    if (i === currentStep) dot.classList.add('active');
    if (i < currentStep)  dot.classList.add('done');
  }

  // Update step title
  document.getElementById('stepTitle').textContent = stepTitles[currentStep - 1];

  // Show/hide buttons
  document.getElementById('btnPrev').style.display   = currentStep > 1 ? 'block' : 'none';
  document.getElementById('btnNext').style.display   = currentStep < totalSteps ? 'block' : 'none';
  document.getElementById('btnSubmit').style.display = currentStep === totalSteps ? 'block' : 'none';

  // If last step show summary
  if (currentStep === totalSteps) showSummary();
}

// Validate each step
function validateStep(step) {
  let valid = true;

  if (step === 1) {
    valid = checkField('fullName', 'errFullName', 'Full name is required') && valid;
    valid = checkEmail('email', 'errEmail') && valid;
    valid = checkPhone('phone', 'errPhone') && valid;
  }

  if (step === 2) {
    valid = checkField('street',  'errStreet',  'Street address is required') && valid;
    valid = checkField('city',    'errCity',    'City is required') && valid;
    valid = checkField('country', 'errCountry', 'Country is required') && valid;
  }

  if (step === 3) {
    valid = checkField('username', 'errUsername', 'Username is required') && valid;
    valid = checkPassword() && valid;
  }

  return valid;
}

// Check if field is empty
function checkField(id, errId, message) {
  const input = document.getElementById(id);
  const val = input.value.trim();
  if (!val) {
    showFieldError(input, errId, message);
    return false;
  }
  clearFieldError(input, errId);
  return true;
}

// Check email format
function checkEmail(id, errId) {
  const input = document.getElementById(id);
  const val = input.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!val) {
    showFieldError(input, errId, 'Email is required');
    return false;
  }
  if (!emailRegex.test(val)) {
    showFieldError(input, errId, 'Enter a valid email address');
    return false;
  }
  clearFieldError(input, errId);
  return true;
}

// Check phone number
function checkPhone(id, errId) {
  const input = document.getElementById(id);
  const val = input.value.trim();
  if (!val) {
    showFieldError(input, errId, 'Phone number is required');
    return false;
  }
  if (val.length < 10) {
    showFieldError(input, errId, 'Enter a valid phone number');
    return false;
  }
  clearFieldError(input, errId);
  return true;
}

// Check password match
function checkPassword() {
  const pass    = document.getElementById('password');
  const confirm = document.getElementById('confirmPassword');
  let valid = true;

  if (!pass.value) {
    showFieldError(pass, 'errPassword', 'Password is required');
    valid = false;
  } else if (pass.value.length < 6) {
    showFieldError(pass, 'errPassword', 'Password must be at least 6 characters');
    valid = false;
  } else {
    clearFieldError(pass, 'errPassword');
  }

  if (!confirm.value) {
    showFieldError(confirm, 'errConfirm', 'Please confirm your password');
    valid = false;
  } else if (pass.value !== confirm.value) {
    showFieldError(confirm, 'errConfirm', 'Passwords do not match');
    valid = false;
  } else {
    clearFieldError(confirm, 'errConfirm');
  }

  return valid;
}

function showFieldError(input, errId, message) {
  input.classList.add('invalid');
  document.getElementById(errId).textContent = message;
}

function clearFieldError(input, errId) {
  input.classList.remove('invalid');
  document.getElementById(errId).textContent = '';
}

// Show final summary
function showSummary() {
  const summary = document.getElementById('summary');
  summary.innerHTML = `
    <div class="summary-section">Personal Info</div>
    <div class="summary-row"><span class="label">Full Name</span><span class="value">${getValue('fullName')}</span></div>
    <div class="summary-row"><span class="label">Email</span><span class="value">${getValue('email')}</span></div>
    <div class="summary-row"><span class="label">Phone</span><span class="value">${getValue('phone')}</span></div>

    <div class="summary-section">Address</div>
    <div class="summary-row"><span class="label">Street</span><span class="value">${getValue('street')}</span></div>
    <div class="summary-row"><span class="label">City</span><span class="value">${getValue('city')}</span></div>
    <div class="summary-row"><span class="label">Country</span><span class="value">${getValue('country')}</span></div>

    <div class="summary-section">Account</div>
    <div class="summary-row"><span class="label">Username</span><span class="value">${getValue('username')}</span></div>
    <div class="summary-row"><span class="label">Password</span><span class="value">••••••••</span></div>
  `;
}

function getValue(id) {
  return document.getElementById(id).value.trim();
}

// Submit form
function submitForm() {
  document.getElementById('summary').style.display = 'none';
  document.getElementById('buttons').style.display = 'none';
  document.getElementById('successMsg').style.display = 'block';
  document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
  document.getElementById('progressFill').style.width = '100%';
  localStorage.removeItem('formAutosave');
}

// Autosave to localStorage
function autosave() {
  const data = {
    fullName: getValue('fullName'),
    email:    getValue('email'),
    phone:    getValue('phone'),
    street:   getValue('street'),
    city:     getValue('city'),
    country:  getValue('country'),
    username: getValue('username'),
  };
  localStorage.setItem('formAutosave', JSON.stringify(data));
}

// Load autosaved data
function loadAutosave() {
  const saved = JSON.parse(localStorage.getItem('formAutosave') || '{}');
  if (saved.fullName) document.getElementById('fullName').value = saved.fullName;
  if (saved.email)    document.getElementById('email').value    = saved.email;
  if (saved.phone)    document.getElementById('phone').value    = saved.phone;
  if (saved.street)   document.getElementById('street').value   = saved.street;
  if (saved.city)     document.getElementById('city').value     = saved.city;
  if (saved.country)  document.getElementById('country').value  = saved.country;
  if (saved.username) document.getElementById('username').value = saved.username;
}
