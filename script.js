// ========== STORAGE ==========
const KEYS = { users:'rw_users_v2', jobs:'rw_jobs_v2', reviews:'rw_reviews_v2', current:'rw_current_v2', lang:'rw_lang' };
let users = JSON.parse(localStorage.getItem(KEYS.users)) || [];
let jobs = JSON.parse(localStorage.getItem(KEYS.jobs)) || [];
let reviews = JSON.parse(localStorage.getItem(KEYS.reviews)) || [];
let currentUser = JSON.parse(localStorage.getItem(KEYS.current)) || null;
let currentLang = localStorage.getItem(KEYS.lang) || 'en';

if (!users.find(u => u.email.toLowerCase() === 'admin@reconnect.com')) {
  users.push({ id:1, name:'Admin', email:'admin@reconnect.com', password:'admin123', role:'admin' });
  save();
}

function save() {
  localStorage.setItem(KEYS.users, JSON.stringify(users));
  localStorage.setItem(KEYS.jobs, JSON.stringify(jobs));
  localStorage.setItem(KEYS.reviews, JSON.stringify(reviews));
  if (currentUser) localStorage.setItem(KEYS.current, JSON.stringify(currentUser));
  localStorage.setItem(KEYS.lang, currentLang);
}

// ========== LANGUAGE ==========
const texts = {
  en: {
    welcome: "Welcome",
    login: "Login",
    register: "Register",
    email: "Email",
    password: "Password",
    name: "Full Name",
    role: "Select Role",
    client: "Client - I need work done",
    worker: "Worker - I want to do work",
    city: "City / Area",
    phone: "Phone Number",
    create: "Create Account",
    accountCreated: "Account created! Now login with same email and password.",
    wrongLogin: "Wrong email or password. Please check again.",
    emailExists: "This email is already registered. Please login.",
    getStarted: "Get Started",
    myJobs: "My Jobs",
    postJob: "Post Job",
    profile: "Profile",
    availableJobs: "Available Jobs",
    myWork: "My Work",
    logout: "Logout"
  },
  ur: {
    welcome: "خوش آمدید",
    login: "لاگ ان",
    register: "رجسٹر",
    email: "ای میل",
    password: "پاس ورڈ",
    name: "پورا نام",
    role: "کردار منتخب کریں",
    client: "کلائنٹ - مجھے کام کرانا ہے",
    worker: "ورکر - مجھے کام کرنا ہے",
    city: "شہر / علاقہ",
    phone: "فون نمبر",
    create: "اکاؤنٹ بنائیں",
    accountCreated: "اکاؤنٹ بن گیا! اب اسی ای میل اور پاس ورڈ سے لاگ ان کریں۔",
    wrongLogin: "غلط ای میل یا پاس ورڈ۔ دوبارہ چیک کریں۔",
    emailExists: "یہ ای میل پہلے سے رجسٹرڈ ہے۔ لاگ ان کریں۔",
    getStarted: "شروع کریں",
    myJobs: "میرے کام",
    postJob: "کام پوسٹ کریں",
    profile: "پروفائل",
    availableJobs: "دستیاب کام",
    myWork: "میرا کام",
    logout: "لاگ آؤٹ"
  }
};

function t(key) { return texts[currentLang][key] || texts.en[key] || key; }

function toggleLang() {
  currentLang = currentLang === 'en' ? 'ur' : 'en';
  save();
  applyLanguage();
}

function applyLanguage() {
  document.querySelectorAll('[data-t]').forEach(el => {
    el.textContent = t(el.dataset.t);
  });
  // Update placeholders
  const loginEmail = document.getElementById('login-email');
  const loginPass = document.getElementById('login-password');
  if (loginEmail) loginEmail.placeholder = t('email');
  if (loginPass) loginPass.placeholder = t('password');
}

// ========== GEMINI ==========
const GEMINI_API_KEY = (window.APP_SECRETS && window.APP_SECRETS.GEMINI_API_KEY) || 'YOUR_GEMINI_API_KEY_HERE';

async function geminiMatch(job, workers) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
    return "Please copy secrets.example.js to secrets.js and add your Gemini API key.";
  }
  const prompt = `Job: ${job.category} in ${job.location}, Budget PKR ${job.price}. Details: ${job.desc}
Workers: ${workers.map(w=>`${w.name} (${w.city}, rating ${getRating(w.id)}, skills: ${w.skills.join(',')})`).join(' | ')}
Suggest best 1-2 workers with short reason.`;
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ contents:[{ parts:[{ text:prompt }] }] })
    });
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
  } catch(e) { return "Error: " + e.message; }
}

function getRating(userId) {
  const rs = reviews.filter(r => r.toId === userId);
  if (!rs.length) return "5.0";
  return (rs.reduce((a,b)=>a + Number(b.stars),0) / rs.length).toFixed(1);
}

// ========== NAVIGATION ==========
function showLanding() { 
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active')); 
  document.getElementById('landing').classList.add('active'); 
  applyLanguage();
}
function showAuth() { 
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active')); 
  document.getElementById('auth').classList.add('active'); 
  applyLanguage();
}
function showApp() { 
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active')); 
  document.getElementById('app').classList.add('active'); 
  loadDashboard(); 
}

document.querySelectorAll('.tab').forEach(tab => tab.onclick = () => {
  document.querySelectorAll('.tab,.form').forEach(el=>el.classList.remove('active'));
  tab.classList.add('active');
  document.getElementById(tab.dataset.tab + '-form').classList.add('active');
});

document.getElementById('reg-role').onchange = e => {
  document.getElementById('worker-extra').classList.toggle('hidden', e.target.value !== 'worker');
};

// ========== AUTH (FIXED) ==========
document.getElementById('register-form').onsubmit = function(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;
  const role = document.getElementById('reg-role').value;

  if (!name || !email || !password || !role) {
    return setMsg("Please fill all fields");
  }

  if (users.find(u => u.email.toLowerCase() === email)) {
    return setMsg(t('emailExists'));
  }

  const user = { 
    id: Date.now(), 
    name, 
    email, 
    password, 
    role, 
    available: true, 
    city: '', 
    phone: '', 
    skills: [] 
  };

  if (role === 'worker') {
    user.city = document.getElementById('reg-city').value.trim();
    user.phone = document.getElementById('reg-phone').value.trim();
    user.skills = [...document.querySelectorAll('.skill-grid input:checked')].map(c => c.value);
  }

  users.push(user);
  save();
  setMsg(t('accountCreated'), true);
  this.reset();
  document.getElementById('worker-extra').classList.add('hidden');
};

document.getElementById('login-form').onsubmit = function(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const pass = document.getElementById('login-password').value;

  const u = users.find(x => x.email.toLowerCase() === email && x.password === pass);
  if (!u) {
    return setMsg(t('wrongLogin'));
  }
  currentUser = u;
  save();
  showApp();
};

function setMsg(text, ok=false) { 
  const m = document.getElementById('auth-msg'); 
  m.textContent = text; 
  m.style.color = ok ? '#2e7d32' : '#c44'; 
}

document.getElementById('logout').onclick = () => { 
  currentUser = null; 
  localStorage.removeItem(KEYS.current); 
  location.reload(); 
};

// ========== DASHBOARD ==========
function loadDashboard() {
  document.getElementById('user-pill').textContent = currentUser.name + ' • ' + currentUser.role;
  const nav = document.getElementById('nav-links');
  if (currentUser.role === 'client') {
    nav.innerHTML = `<a class="active" onclick="loadClient()">${t('myJobs')}</a><a onclick="loadPostJob()">${t('postJob')}</a><a onclick="loadProfile()">${t('profile')}</a>`;
  } else if (currentUser.role === 'worker') {
    nav.innerHTML = `<a class="active" onclick="loadWorker()">${t('availableJobs')}</a><a onclick="loadMyWork()">${t('myWork')}</a><a onclick="loadProfile()">${t('profile')}</a>`;
  } else {
    nav.innerHTML = `<a class="active" onclick="loadAdmin()">Overview</a>`;
  }
  if (currentUser.role === 'client') loadClient();
  else if (currentUser.role === 'worker') loadWorker();
  else loadAdmin();
}

function loadAdmin() {
  document.getElementById('page-title').textContent = 'Admin Overview';
  document.getElementById('content').innerHTML = `
    <div class="stats">
      <div class="stat"><h3>${users.length}</h3><p>Total Users</p></div>
      <div class="stat"><h3>${jobs.length}</h3><p>Total Jobs</p></div>
      <div class="stat"><h3>${users.filter(u=>u.role==='worker' && u.available).length}</h3><p>Available Workers</p></div>
    </div>
    <div class="card"><h3>Recent Jobs</h3>
      ${jobs.slice(-5).reverse().map(j => `<div class="job-card"><b>${j.category}</b> • ${j.location} • PKR ${j.price} <span class="badge">${j.status}</span></div>`).join('') || 'No jobs yet'}
    </div>`;
}

function loadPostJob() {
  document.getElementById('page-title').textContent = 'Post New Job';
  document.getElementById('content').innerHTML = `
    <div class="card">
      <form id="jobForm">
        <select id="jcat" required>
          <option value="">Select Work Type</option>
          <option>Painter</option>
          <option>Electrician</option>
          <option>Plumber</option>
          <option>Carpenter</option>
          <option>Mason</option>
          <option>Cleaner</option>
        </select>
        <input id="jloc" placeholder="Location (City / Area)" required style="margin-top:12px">
        <input id="jprice" type="number" placeholder="Budget (PKR)" required style="margin-top:12px">
        <textarea id="jdesc" placeholder="What work do you need?" rows="4" required style="margin-top:12px"></textarea>
        <button class="btn primary" style="margin-top:15px">Post Job</button>
      </form>
    </div>`;
  document.getElementById('jobForm').onsubmit = e => {
    e.preventDefault();
    jobs.push({
      id: Date.now(),
      clientId: currentUser.id,
      clientName: currentUser.name,
      category: document.getElementById('jcat').value,
      location: document.getElementById('jloc').value,
      price: document.getElementById('jprice').value,
      desc: document.getElementById('jdesc').value,
      status: 'Open'
    });
    save();
    alert('Job posted successfully!');
    loadClient();
  };
}

function loadClient() {
  document.getElementById('page-title').textContent = 'My Jobs';
  const my = jobs.filter(j => j.clientId === currentUser.id);
  document.getElementById('content').innerHTML = `
    <button class="btn primary" onclick="loadPostJob()" style="margin-bottom:20px">+ Post New Job</button>
    ${my.map(j => `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div>
            <b>${j.category}</b> • ${j.location}<br>
            <small>Budget: PKR ${j.price}<br>${j.desc}</small>
          </div>
          <span class="badge">${j.status}</span>
        </div>
        ${j.status === 'Open' ? `<div style="margin-top:12px"><button class="btn secondary" onclick="findMatches(${j.id})">Find Workers</button></div><div id="match-${j.id}"></div>` : ''}
        ${j.workerName ? `<p style="margin-top:10px"><b>Worker:</b> ${j.workerName}</p>` : ''}
      </div>`).join('') || '<p>No jobs yet. Post your first job.</p>'}
  `;
}

function findMatches(jobId) {
  const job = jobs.find(j => j.id === jobId);
  const workers = users.filter(u => u.role === 'worker' && u.available && u.skills && u.skills.includes(job.category));
  const div = document.getElementById('match-' + jobId);
  if (!workers.length) {
    div.innerHTML = '<p style="margin-top:10px">No available worker for this work type right now.</p>';
    return;
  }
  div.innerHTML = workers.map(w => `
    <div class="worker-card" style="margin-top:10px;padding:12px;border:1px solid #eee;border-radius:10px">
      <b>${w.name}</b> • ${w.city || 'N/A'} • Rating ${getRating(w.id)} ★<br>
      <small>${(w.skills || []).join(', ')}</small><br>
      <button class="btn primary" style="margin-top:8px;padding:8px 16px" onclick="assign(${jobId}, ${w.id})">Select This Worker</button>
    </div>`).join('');
  div.innerHTML += `<button class="btn outline" style="margin-top:10px" onclick="geminiSuggest(${jobId})">AI Suggestion</button><div id="gem-${jobId}" style="margin-top:10px"></div>`;
}

async function geminiSuggest(jobId) {
  const job = jobs.find(j => j.id === jobId);
  const workers = users.filter(u => u.role === 'worker' && u.available && u.skills && u.skills.includes(job.category));
  const el = document.getElementById('gem-' + jobId);
  el.innerHTML = 'AI is thinking...';
  const text = await geminiMatch(job, workers);
  el.innerHTML = '<b>AI Suggestion:</b><br>' + text.replace(/\n/g, '<br>');
}

function assign(jobId, workerId) {
  const job = jobs.find(j => j.id === jobId);
  const w = users.find(u => u.id === workerId);
  job.status = 'Assigned';
  job.workerId = workerId;
  job.workerName = w.name;
  save();
  alert(w.name + ' selected!');
  loadClient();
}

function loadWorker() {
  document.getElementById('page-title').textContent = 'Available Jobs';
  document.getElementById('content').innerHTML = `
    <div class="card" style="display:flex;justify-content:space-between;align-items:center">
      <div>Your Status: <b>${currentUser.available ? 'Available' : 'Busy'}</b></div>
      <button class="btn secondary" onclick="toggleAvail()">${currentUser.available ? 'Mark as Busy' : 'Mark as Available'}</button>
    </div>
    ${jobs.filter(j => j.status === 'Open' && currentUser.skills && currentUser.skills.includes(j.category)).map(j => `
      <div class="job-card">
        <b>${j.category}</b> • ${j.location} • PKR ${j.price}<br>
        <small>${j.desc}</small><br>
        <button class="btn primary" style="margin-top:10px;padding:8px 16px" onclick="acceptJob(${j.id})">Accept Job</button>
      </div>`).join('') || '<p>No matching jobs right now.</p>'}
  `;
}

function toggleAvail() {
  currentUser.available = !currentUser.available;
  const i = users.findIndex(u => u.id === currentUser.id);
  if (i !== -1) users[i].available = currentUser.available;
  save();
  loadWorker();
}

function acceptJob(jobId) {
  const job = jobs.find(j => j.id === jobId);
  if (!job || job.status !== 'Open') return;
  job.status = 'Accepted';
  job.workerId = currentUser.id;
  job.workerName = currentUser.name;
  save();
  alert('Job accepted!');
  loadMyWork();
}

function loadMyWork() {
  document.getElementById('page-title').textContent = 'My Work';
  const my = jobs.filter(j => j.workerId === currentUser.id);
  document.getElementById('content').innerHTML = my.map(j => `
    <div class="card">
      <b>${j.category}</b> • ${j.location}<br>
      <small>${j.desc}</small>
      <div style="margin-top:10px"><span class="badge">${j.status}</span></div>
      ${j.status === 'Accepted' ? `<button class="btn secondary" style="margin-top:10px" onclick="completeJob(${j.id})">Mark as Completed</button>` : ''}
    </div>`).join('') || '<p>No work yet.</p>';
}

function completeJob(jobId) {
  const job = jobs.find(j => j.id === jobId);
  job.status = 'Completed';
  save();
  const stars = prompt('Rate the client (1 to 5):');
  if (stars && !isNaN(stars)) {
    reviews.push({ id: Date.now(), fromId: currentUser.id, toId: job.clientId, stars: Number(stars), text: 'Completed work' });
    save();
  }
  alert('Job marked as completed!');
  loadMyWork();
}

function loadProfile() {
  document.getElementById('page-title').textContent = 'My Profile';
  const u = currentUser;
  document.getElementById('content').innerHTML = `
    <div class="card">
      <h3>${u.name}</h3>
      <p>${u.email} • ${u.role}</p>
      ${u.role === 'worker' ? `
        <p>City: ${u.city || '-'} | Phone: ${u.phone || '-'}</p>
        <p>Skills: ${(u.skills || []).join(', ') || 'None'}</p>
        <p>Rating: ${getRating(u.id)} ★</p>
      ` : ''}
      <div style="margin-top:15px"><b>Reviews:</b><br>
        ${reviews.filter(r => r.toId === u.id).map(r => `${r.stars}★`).join(' ') || 'No reviews yet'}
      </div>
    </div>
  `;
}

// Init
if (currentUser) showApp();
else showLanding();
applyLanguage();

// ========== MATCHING DASHBOARD ==========
function loadMatchingDashboard() {
  document.getElementById('page-title').textContent = 'Matching Dashboard';
  const openJobs = jobs.filter(j => j.status === 'Open');
  const availableWorkers = users.filter(u => u.role === 'worker' && u.available);

  let html = `
    <div class="card">
      <h3>Live Matching</h3>
      <p>Open Jobs: ${openJobs.length} | Available Workers: ${availableWorkers.length}</p>
    </div>
  `;

  if (openJobs.length === 0) {
    html += `<div class="card"><p>No open jobs right now.</p></div>`;
  } else {
    openJobs.forEach(job => {
      const matchedWorkers = availableWorkers.filter(w => w.skills && w.skills.includes(job.category));
      html += `
        <div class="card">
          <div style="display:flex;justify-content:space-between">
            <div>
              <b>Job:</b> ${job.category} • ${job.location}<br>
              <small>Client: ${job.clientName} | Budget: PKR ${job.price}<br>${job.desc}</small>
            </div>
            <span class="badge">Open</span>
          </div>
          <div style="margin-top:12px">
            <b>Matching Workers (${matchedWorkers.length}):</b>
            ${matchedWorkers.length ? matchedWorkers.map(w => `
              <div style="padding:8px;background:#f7f5f2;border-radius:8px;margin-top:6px">
                ${w.name} • ${w.city || 'N/A'} • Rating ${getRating(w.id)} ★
                <button class="btn primary" style="margin-left:10px;padding:6px 12px;font-size:13px" onclick="assign(${job.id}, ${w.id})">Match Now</button>
              </div>
            `).join('') : '<p style="color:#888">No worker available for this skill.</p>'}
          </div>
          <button class="btn outline" style="margin-top:10px" onclick="geminiSuggest(${job.id})">AI Match Suggestion</button>
          <div id="gem-${job.id}" style="margin-top:8px"></div>
        </div>
      `;
    });
  }

  // Show already matched
  const matchedJobs = jobs.filter(j => j.status === 'Assigned' || j.status === 'Accepted');
  if (matchedJobs.length) {
    html += `<div class="card"><h3>Already Matched</h3>`;
    matchedJobs.forEach(j => {
      html += `<div class="job-card"><b>${j.category}</b> → ${j.workerName || 'Worker'} (Client: ${j.clientName}) <span class="badge">${j.status}</span></div>`;
    });
    html += `</div>`;
  }

  document.getElementById('content').innerHTML = html;
}

// Update loadDashboard to include Matching for admin and maybe others
const originalLoadDashboard = loadDashboard;
loadDashboard = function() {
  document.getElementById('user-pill').textContent = currentUser.name + ' • ' + currentUser.role;
  const nav = document.getElementById('nav-links');
  if (currentUser.role === 'client') {
    nav.innerHTML = `<a class="active" onclick="loadClient()">My Jobs</a><a onclick="loadPostJob()">Post Job</a><a onclick="loadMatchingDashboard()">Matching</a><a onclick="loadProfile()">Profile</a>`;
  } else if (currentUser.role === 'worker') {
    nav.innerHTML = `<a class="active" onclick="loadWorker()">Available Jobs</a><a onclick="loadMyWork()">My Work</a><a onclick="loadMatchingDashboard()">Matching</a><a onclick="loadProfile()">Profile</a>`;
  } else {
    nav.innerHTML = `<a class="active" onclick="loadAdmin()">Overview</a><a onclick="loadMatchingDashboard()">Matching Dashboard</a>`;
  }
  if (currentUser.role === 'client') loadClient();
  else if (currentUser.role === 'worker') loadWorker();
  else loadAdmin();
};
