const VALID_USER = {
  email: 'mahin@mahin.com',
  password: 'pOOpQ3488',
};

const state = {
  emails: JSON.parse(localStorage.getItem('emailMaintenanceEmails') || '[]'),
  history: JSON.parse(localStorage.getItem('emailMaintenanceHistory') || '[]'),
  smsMessages: [],
};

const loginScreen = document.getElementById('login-screen');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const addEmailForm = document.getElementById('add-email-form');
const newEmailInput = document.getElementById('new-email');
const addEmailMessage = document.getElementById('add-email-message');
const emailListEl = document.getElementById('email-list');
const historyListEl = document.getElementById('history-list');
const smsFeedEl = document.getElementById('sms-feed');
const navButtons = document.querySelectorAll('.nav-btn');
const logoutBtn = document.getElementById('logout-btn');

function saveState() {
  localStorage.setItem('emailMaintenanceEmails', JSON.stringify(state.emails));
  localStorage.setItem('emailMaintenanceHistory', JSON.stringify(state.history));
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function validateEmail(email) {
  const normalized = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
}

function parseEmails(input) {
  return input
    .split(/[,\n\r]+/)
    .map((item) => normalizeEmail(item))
    .filter((item) => item.length > 0);
}

function setActivePanel(panelId) {
  document.querySelectorAll('.panel').forEach((panel) => {
    panel.classList.add('hidden');
  });
  document.getElementById(panelId).classList.remove('hidden');
}

function renderEmailList() {
  emailListEl.innerHTML = '';
  if (!state.emails.length) {
    emailListEl.innerHTML = '<div class="email-item">No emails have been added yet.</div>';
    return;
  }
  state.emails.forEach((email, index) => {
    const item = document.createElement('div');
    item.className = 'email-item';
    item.innerHTML = `
      <span>${index + 1}. ${email}</span>
      <button class="copy-btn" data-email="${email}">Copy</button>
    `;
    emailListEl.appendChild(item);
  });
}

function renderHistory() {
  historyListEl.innerHTML = '';
  if (!state.history.length) {
    historyListEl.innerHTML = '<div class="history-item">No email usage history yet.</div>';
    return;
  }
  state.history
    .slice()
    .reverse()
    .forEach((entry) => {
      const item = document.createElement('div');
      item.className = 'history-item';
      item.innerHTML = `
        <div><strong>${entry.email}</strong></div>
        <div>Used at: ${new Date(entry.time).toLocaleString()}</div>
        <div>Action: ${entry.action}</div>
      `;
      historyListEl.appendChild(item);
    });
}

function renderSmsFeed() {
  smsFeedEl.innerHTML = '';
  if (!state.smsMessages.length) {
    smsFeedEl.innerHTML = '<div class="sms-item">No SMS or Gmail activity yet. New events appear in real time.</div>';
    return;
  }
  state.smsMessages.slice().reverse().forEach((message) => {
    const item = document.createElement('div');
    item.className = 'sms-item';
    item.innerHTML = `
      <div><strong>${message.to}</strong> <span class="badge">${message.type}</span></div>
      <div>${message.text}</div>
      <small>${new Date(message.time).toLocaleTimeString()}</small>
    `;
    smsFeedEl.appendChild(item);
  });
}

function addHistory(email, action) {
  state.history.push({ email, action, time: Date.now() });
  saveState();
  renderHistory();
}

function handleCopyEmail(email) {
  navigator.clipboard.writeText(email).then(() => {
    addHistory(email, 'Copied email from Email List');
    renderEmailList();
    renderHistory();
    showMessage(`Copied ${email}`);
  });
}

function showMessage(message) {
  addEmailMessage.textContent = message;
  setTimeout(() => {
    addEmailMessage.textContent = '';
  }, 2200);
}

function simulateIncomingSms() {
  if (!state.emails.length) {
    renderSmsFeed();
    return;
  }

  const email = state.emails[Math.floor(Math.random() * state.emails.length)];
  const eventTypes = ['SMS', 'Gmail'];
  const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
  const messages = {
    SMS: [
      'New login alert',
      'Verification code: 568934',
      'Your account was accessed',
      'Reminder: check your inbox',
      'Email forwarding enabled',
    ],
    Gmail: [
      'New Gmail message received',
      'Gmail login notification',
      'Password reset email delivered',
      'Promotion email arrived',
      'Security alert from Google',
    ],
  };
  const text = messages[type][Math.floor(Math.random() * messages[type].length)];
  state.smsMessages.push({ to: email, text, time: Date.now(), type });
  state.smsMessages = state.smsMessages.slice(-15);
  renderSmsFeed();
}

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (email === VALID_USER.email && password === VALID_USER.password) {
    loginScreen.classList.add('hidden');
    dashboard.classList.remove('hidden');
    document.getElementById('user-welcome').classList.remove('hidden');
    renderEmailList();
    renderHistory();
    renderSmsFeed();
    loginError.textContent = '';
  } else {
    loginError.textContent = 'Invalid user or password.';
  }
});

addEmailForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const allEmails = parseEmails(newEmailInput.value);
  if (!allEmails.length) {
    addEmailMessage.textContent = 'Please enter at least one valid email address.';
    return;
  }

  const added = [];
  const invalid = [];
  const duplicates = [];

  allEmails.forEach((email) => {
    if (!validateEmail(email)) {
      invalid.push(email);
      return;
    }
    if (state.emails.includes(email)) {
      duplicates.push(email);
      return;
    }
    state.emails.push(email);
    added.push(email);
  });

  if (!added.length) {
    addEmailMessage.textContent = invalid.length
      ? 'No valid new emails were added. Check your input.'
      : 'All emails are already in the list.';
    return;
  }

  saveState();
  renderEmailList();
  added.forEach((email) => addHistory(email, 'Added email'));
  newEmailInput.value = '';
  showMessage(`Added ${added.length} email(s)`);
});

emailListEl.addEventListener('click', (event) => {
  const button = event.target.closest('.copy-btn');
  if (!button) return;
  handleCopyEmail(button.dataset.email);
});

navButtons.forEach((button) => {
  button.addEventListener('click', () => {
    navButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');
    setActivePanel(button.dataset.panel);
  });
});

logoutBtn.addEventListener('click', () => {
  dashboard.classList.add('hidden');
  loginScreen.classList.remove('hidden');
  document.getElementById('user-welcome').classList.add('hidden');
  loginForm.reset();
});

setInterval(simulateIncomingSms, 9000);
renderEmailList();
renderHistory();
renderSmsFeed();
