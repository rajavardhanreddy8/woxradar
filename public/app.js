const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

let viewer;
let reviewerMode = false;

const REVIEWER_EMAIL = "reviewer@woxradar.demo";
const REVIEWER_PASSWORD = "ReviewWox!2026";
const STORAGE_KEY = "woxradar-codedex-v2";

const basePosts = [
  {
    id: "a1", type: "Activity", title: "Designing with AI: maker session",
    detail: "Bring one unfinished idea. Leave with a small prototype and new collaborators.",
    time: "Fri · 4:30 PM", place: "Innovation Lab · Block C",
    tags: ["AI", "Design", "Build"], count: 7
  },
  {
    id: "a2", type: "Opportunity", title: "Hackathon team call: climate data",
    detail: "Two more people needed for data, product or frontend before Saturday's shortlist.",
    time: "Deadline · Thu", place: "Open to all schools",
    tags: ["Hackathon", "Data", "Team"]
  },
  {
    id: "a3", type: "Exchange", title: "Scientific calculator, available to borrow",
    detail: "Casio fx-991ES Plus. Free to borrow until Monday afternoon.",
    time: "Available now", place: "Library pickup",
    tags: ["Borrow", "Academic"]
  },
  {
    id: "a4", type: "Gig", title: "Need an event photographer for Saturday",
    detail: "Two hours at the entrepreneurship mixer. Paid student gig; send a portfolio link.",
    time: "Sat · 5:00 PM", place: "Central Quad",
    tags: ["Photography", "Paid"]
  }
];

const baseCircles = [
  { id: "c1", name: "AI Builders at Woxsen", description: "Share unfinished AI projects, find collaborators and build together every Friday.", visibility: "public", category: "Technology", creator: "Campus member", members: 42 },
  { id: "c2", name: "Weekend Photowalks", description: "Casual campus photo walks for beginners, phone photographers and camera users.", visibility: "public", category: "Creative", creator: "Campus member", members: 18 },
  { id: "c3", name: "Founders' Build Circle", description: "A small accountability circle for students actively validating or shipping an idea.", visibility: "private", category: "Entrepreneurship", creator: "Circle organiser", members: 12 },
  { id: "c4", name: "Research Paper Sprint", description: "Weekly focused sessions for students preparing literature reviews, experiments or papers.", visibility: "private", category: "Research", creator: "Campus member", members: 16 }
];

const matchCandidates = [
  {
    id: "m1", name: "Student 1", initials: "S1", course: "Course hidden", year: "3", school: "Woxsen University",
    reasons: ["Both opted into this activity", "Shared circle: Founders' Build Circle", "Shared interests: AI, Product", "Available: Friday evening"],
    starter: "What are you hoping to prototype at the maker session?"
  },
  {
    id: "m2", name: "Student 2", initials: "S2", course: "Course hidden", year: "2", school: "Woxsen University",
    reasons: ["Both opted into this activity", "Shared interests: AI, Photography", "Comfortable with a small group"],
    starter: "Want to team up on the design side of the prototype?"
  },
  {
    id: "m3", name: "Student 3", initials: "S3", course: "Course hidden", year: "4", school: "Woxsen University",
    reasons: ["Both opted into this activity", "Available: Weekday evenings", "Both open to meeting across schools"],
    starter: "Would you like to meet near the Innovation Lab before it starts?"
  }
];

const profileSections = [
  {
    name: "About you",
    title: "Your basics · Questions 1–4",
    copy: "Only your display name, course and year can appear on an eligible match card."
  },
  {
    name: "Entertainment",
    title: "Entertainment · Questions 5–7",
    copy: "Pick what genuinely fits. These optional answers create better conversation starters.",
    questions: [
      { key: "11", max: 4, label: "5. What kind of movies or shows pull you in?", choices: ["Comedy", "Thriller/mystery", "Action", "Romance", "Horror", "Sci-fi/fantasy", "Drama", "Crime", "Animation", "Feel-good", "Documentary", "Musical", "K-drama/anime"] },
      { key: "17", max: 5, label: "6. What usually ends up in your playlist?", choices: ["Telugu songs", "Hindi songs", "Other Indian film songs", "English pop", "K-pop", "Indian indie", "International indie", "Hip-hop/rap", "Rock/metal", "EDM", "Classical", "Folk", "Devotional", "Lo-fi", "Mix of everything", "Don't listen much"] },
      { key: "16", max: 2, label: "7. What's your kind of watch plan?", choices: ["Watch alone, discuss later", "With one friend", "Small group", "Cinema outing", "Online watch-together", "No preference"] }
    ]
  },
  {
    name: "Interests & plans",
    title: "Interests & plans · Questions 8–10",
    copy: "Choose the things that could give a new conversation a real starting point.",
    questions: [
      { key: "29", max: 2, label: "8. What would make WoxRadar worth opening?", choices: ["A reason to say hi", "Friends outside class", "Someone to hang out with", "Movie/music/meme conversation", "Join a plan", "Comfortable small group", "Study/project buddy", "Just exploring"] },
      { key: "31", max: 5, label: "9. Apart from entertainment, what do you enjoy doing?", choices: ["Food places", "Walking/exploring", "Sports/fitness", "Photography", "Art/design", "Dance", "Singing/instruments", "Reading/writing", "Cooking", "Coding/making", "Events", "Volunteering", "Fashion", "Talking/hanging out", "Resting", "Still figuring it out"] },
      { key: "35", max: 2, label: "10. What kind of company sounds good?", choices: ["One person to know", "Small familiar group", "Shared-interest group", "Different people for activities", "Online chat first", "Not sure"] }
    ]
  },
  {
    name: "Your communication",
    title: "Communication & comfort · Questions 11–14",
    copy: "You stay in control of how and when another student can contact you.",
    questions: [
      { key: "43", max: 2, label: "11. What makes a first message easier to answer?", choices: ["Specific shared-interest question", "Meme/recommendation with context", "Clear small-plan invitation", "Simple hello", "Shared group introduction", "Short no-pressure message", "Depends on person"] },
      { key: "52", max: 1, label: "12. When getting to know someone new, what's your comfortable starting point?", choices: ["Comfortable meeting one-on-one", "Prefer a group first", "Prefer texting before meeting", "Depends on the person", "Still figuring it out"] },
      { key: "34", max: 5, label: "13. Which words describe your vibe?", choices: ["Quiet", "Chatty", "Playful", "Laid-back", "Curious", "Thoughtful", "Spontaneous", "Practical", "Creative", "Helpful", "Direct", "Ambitious", "Depends on company"] },
      { key: "56", max: 7, label: "14. What should someone respect while getting to know you?", choices: ["Time to reply", "Ask before calling", "Text before meeting", "Public first meetings", "Don't pressure personal details", "Let me decline", "Keep it friendly unless mutually changed"] }
    ]
  },
  {
    name: "Review & privacy",
    title: "Your introduction",
    copy: "Review your details and choose whether verified students can discover you."
  }
];

const defaultState = {
  tab: "explore",
  filter: "All",
  query: "",
  customPosts: [],
  customCircles: [],
  joinedCircles: [],
  pendingCircles: [],
  reactions: {},
  comments: {},
  selectedActivity: "a1",
  matchingJoined: false,
  requests: [],
  profileStep: 0,
  answers: { "11": [], "17": [], "16": [], "29": [], "31": [], "35": [], "43": [], "52": [], "34": [], "56": [] },
  profile: {
    name: "Campus member",
    school: "",
    course: "",
    year: "",
    email: "",
    social: "",
    verified: false,
    discovery: false,
    shareInterests: true,
    languageMatching: false
  }
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    const preferences = { tab: saved.tab || "explore", filter: saved.filter || "All", query: saved.query || "" };
    // Older releases stored the whole campus session here. Keep navigation preferences only.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    return { ...structuredClone(defaultState), ...preferences };
  } catch {
    return structuredClone(defaultState);
  }
}

let state = loadState();
let toastTimer;
let sharedDataAvailable = true;
let liveMatches = [];
let campusListsLoaded = false;
let bootVersion = 0;
const offlineStorageKey = "woxradar-offline-campus-v1";
const offlineLifetime = 24 * 60 * 60 * 1000;

function clearOfflineCampus() {
  try { localStorage.removeItem(offlineStorageKey); } catch {}
}

function offlineCampus() {
  try {
    const saved = JSON.parse(localStorage.getItem(offlineStorageKey));
    if (saved && Date.now() - saved.savedAt < offlineLifetime) return saved;
    clearOfflineCampus();
  } catch {}
  return null;
}

async function saveOfflineCampus() {
  const userId = viewer?.userId;
  const registration = await offlineWorker;
  if (!registration?.active && !navigator.serviceWorker?.controller) {
    return showToast("Offline access is still preparing. Try again in a moment.");
  }
  if (!userId || userId !== viewer?.userId || !campusListsLoaded) return;
  try {
    const posts = state.customPosts.filter(post => post.status === "open")
      .map(({ title, type, time, place }) => ({ title, type, time, place }));
    const circles = state.customCircles.filter(circle => circle.visibility === "public").slice(0, 40)
      .map(({ name, category }) => ({ name, category }));
    localStorage.setItem(offlineStorageKey, JSON.stringify({ userId, savedAt: Date.now(), posts, circles }));
    showToast("Explore and public Circles are saved on this device for 24 hours.");
  } catch {
    showToast("This browser could not save the offline copy.");
  }
}

function showOffline() {
  ++bootVersion;
  campusListsLoaded = false;
  liveMatches = [];
  viewer = undefined;
  reviewerMode = false;
  state = loadState();
  closeModal();
  $("#modalContent").replaceChildren();
  $("#workspace").replaceChildren();
  $("#appShell").hidden = true;
  const saved = offlineCampus();
  const screen = $("#authScreen");
  screen.hidden = false;
  screen.innerHTML = `<section class="auth-card offline-card">
    <span class="auth-brand">${icon("compass")} WoxRadar · Woxsen</span>
    <h1>You’re offline</h1>
    <p>${saved ? `Showing the campus list saved ${esc(new Date(saved.savedAt).toLocaleString())}. Reconnect to see updates or post.` : "Reconnect to sign in and save a copy of Explore and public Circles for offline browsing."}</p>
    ${saved ? `<label class="field">Search saved campus items<input id="offlineSearch" type="search" placeholder="Search posts and Circles"></label>
      <div id="offlineLists"></div>
      <button class="btn btn-outline" id="clearOffline" type="button">Clear saved copy</button>` : ""}
    <button class="btn btn-dark" id="retryCampus" type="button">Try reconnecting</button>
  </section>`;
  $("#retryCampus").addEventListener("click", boot);
  if (!saved) return;
  const search = $("#offlineSearch");
  const renderLists = () => {
    const query = search.value.trim().toLowerCase();
    const list = (items, title, label) => {
      const matches = items.filter(item => Object.values(item).join(" ").toLowerCase().includes(query));
      return `<section class="offline-list"><h2>${title}</h2>${matches.length ? `<ul>${matches.map(item =>
        `<li><strong>${esc(label(item))}</strong><small>${esc((item.name ? [item.category] : [item.type, item.time, item.place]).filter(Boolean).join(" · "))}</small></li>`).join("")}</ul>` : "<p>No saved items match.</p>"}</section>`;
    };
    $("#offlineLists").innerHTML = list(saved.posts, "Explore", item => item.title)
      + list(saved.circles, "Public Circles", item => item.name);
  };
  renderLists();
  search.addEventListener("input", renderLists);
  $("#clearOffline").addEventListener("click", () => { clearOfflineCampus(); showOffline(); });
}

async function request(url, options) {
  const response = await fetch(url, { cache: "no-store", ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "WoxRadar could not complete that action.");
    error.status = response.status;
    throw error;
  }
  return data;
}

async function authRequest(payload) {
  const response = await fetch("/api/auth", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return response.json().catch(() => ({ error: "Authentication request failed." }));
}

function showAuthentication(message = "") {
  $("#appShell").hidden = true;
  const screen = $("#authScreen");
  screen.hidden = false;
  screen.innerHTML = `<section class="auth-card">
    <span class="auth-brand">${icon("compass")} WoxRadar · Woxsen</span>
    <h1>Meet through something you both want to do.</h1>
    <p>Use your @woxsen.edu.in account to access WoxRadar.</p>
    <form id="authForm" class="auth-form">
      <button id="googleSignIn" class="btn btn-outline" type="button">Continue with Google</button>
      <div class="auth-divider"><span>Or use email and password</span></div>
      <label class="field">College email<input name="email" type="email" required autocomplete="email" placeholder="you@woxsen.edu.in"></label>
      <label class="field">Password<input name="password" type="password" required minlength="8" autocomplete="current-password" placeholder="8+ characters, uppercase, lowercase, number"></label>
      <button class="btn btn-dark" type="submit">Sign in or create account ${icon("arrow")}</button>
      <p id="authMessage" class="auth-message" ${message ? "" : "hidden"}>${esc(message)}</p>
      <button id="resendConfirmation" class="btn btn-outline" type="button">Resend confirmation email</button>
    </form>
    <div class="auth-features"><div class="auth-feature"><strong>Woxsen-only access</strong><p>Supabase confirms the college inbox before the account can enter.</p></div><div class="auth-feature"><strong>Consent-first discovery</strong><p>Discovery and contact sharing remain under each student's control.</p></div></div>
  </section>`;
  $("#authForm").addEventListener("submit", authenticate);
  $("#googleSignIn").addEventListener("click", signInWithGoogle);
  $("#resendConfirmation").addEventListener("click", resendConfirmation);
}

async function signInWithGoogle() {
  const button = $("#googleSignIn");
  button.disabled = true;
  try {
    const result = await authRequest({ action: "google" });
    if (!result.url) throw new Error(result.error || "Could not start Google sign-in.");
    window.location.assign(result.url);
  } catch (error) {
    authMessage(error.message);
    button.disabled = false;
  }
}

function authMessage(message) {
  const output = $("#authMessage");
  output.textContent = message;
  output.hidden = false;
}

async function authenticate(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const email = String(form.get("email") || "").trim().toLowerCase();
  const password = String(form.get("password") || "");
  if (email === REVIEWER_EMAIL && password === REVIEWER_PASSWORD) return startReviewerPreview();
  if (!email.endsWith("@woxsen.edu.in")) return authMessage("Use your @woxsen.edu.in email address.");
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
    return authMessage("Use 8+ characters with an uppercase letter, lowercase letter, and number.");
  }
  const button = $("button[type=submit]", event.currentTarget);
  button.disabled = true;
  try {
    const signedIn = await authRequest({ action: "signin", email, password });
    if (signedIn.session) return window.location.assign("/?setup=1");
    const signInError = signedIn.error || "";
    if (/email not confirmed/i.test(signInError)) {
      const resend = await authRequest({ action: "resend", email });
      if (resend.error) throw new Error(resend.error);
      authMessage("A fresh confirmation link was sent. Open only the newest link once, then sign in.");
      return;
    }
    if (!/invalid login credentials/i.test(signInError)) throw new Error(signInError || "Could not sign in.");
    const result = await authRequest({ action: "signup", email, password });
    if (result.error) throw new Error(result.error);
    authMessage("Check your Woxsen inbox for the confirmation email. Open the newest link once before signing in.");
  } catch (error) {
    authMessage(error.message || "Could not sign in. Please try again.");
  } finally {
    button.disabled = false;
  }
}

async function resendConfirmation() {
  const form = $("#authForm");
  const email = String(new FormData(form).get("email") || "").trim().toLowerCase();
  if (!email.endsWith("@woxsen.edu.in")) return authMessage("Enter your Woxsen email first.");
  const button = $("#resendConfirmation");
  button.disabled = true;
  try {
    const result = await authRequest({ action: "resend", email });
    if (result.error) throw new Error(result.error);
    authMessage("A fresh confirmation link was sent. Check Inbox, Spam, and Promotions; open only the newest link once.");
  } catch (error) {
    authMessage(error.message || "Could not send a confirmation link.");
  } finally {
    button.disabled = false;
  }
}

function startReviewerPreview() {
  reviewerMode = true;
  sharedDataAvailable = false;
  state = structuredClone(defaultState);
  state.matchingJoined = true;
  applyViewer({
    displayName: "WoxRadar Reviewer",
    school: "External evaluation",
    course: "Product review",
    year: "alumni",
    email: REVIEWER_EMAIL,
    initials: "WR",
    collegeVerified: true,
    profileCompleted: true,
    discoveryEnabled: true,
    onboardingStep: 4,
    socialContacts: [],
    preferences: { shareEntertainment: true, languageMatchingOptIn: false, answers: {} }
  });
  $("#authScreen").hidden = true;
  $("#appShell").hidden = false;
  updateChrome();
  renderCurrent();
  showToast("Reviewer preview is using sample data only.");
}

function applyViewer(profile) {
  viewer = profile;
  state.profile = {
    ...state.profile,
    name: profile.displayName || state.profile.name,
    school: profile.school || "",
    course: profile.course || "",
    year: profile.year || "",
    email: profile.collegeEmail || profile.email || "",
    social: profile.socialContacts?.[0]?.value || "",
    verified: Boolean(profile.collegeVerified),
    discovery: Boolean(profile.discoveryEnabled),
    shareInterests: Boolean(profile.preferences?.shareEntertainment),
    languageMatching: Boolean(profile.preferences?.languageMatchingOptIn)
  };
  state.profileStep = Number(profile.onboardingStep || 0);
  const savedAnswers = profile.preferences?.answers || {};
  state.answers = {
    ...defaultState.answers,
    "11": savedAnswers["11"] || [],
    "17": savedAnswers["17"] || [],
    "16": savedAnswers["16"] || [],
    "29": savedAnswers["29"] || [],
    "31": savedAnswers["31"] || [],
    "35": savedAnswers["35"] || [],
    "43": savedAnswers["43"] || [],
    "52": savedAnswers["52"] || [],
    "34": savedAnswers["34"] || [],
    "56": savedAnswers["56"] || []
  };
  $("#userAvatar").textContent = profile.initials || "?";
}

async function boot() {
  if (!navigator.onLine) return showOffline();
  const version = ++bootVersion;
  const params = new URLSearchParams(location.search);
  try {
    const profileResult = await fetch("/api/profile", { cache: "no-store" });
    if (version !== bootVersion) return;
    if (profileResult.status === 401) {
      clearOfflineCampus();
      if (params.has("google_campus_email")) return showAuthentication("Choose your @woxsen.edu.in Google account.");
      if (params.has("google_failed")) return showAuthentication("Google sign-in could not be completed. Try again or use email and password.");
      if (params.has("confirmed")) return showAuthentication("Your email is confirmed. Sign in to continue.");
      if (params.has("confirmation_failed")) return showAuthentication("That confirmation link is no longer valid. Request a fresh link and open only the newest one.");
      return showAuthentication();
    }
    const data = await profileResult.json();
    if (version !== bootVersion) return;
    if (!profileResult.ok || !data.profile) throw new Error(data.error || "Could not load your account.");
    if (offlineCampus()?.userId !== data.profile.userId) clearOfflineCampus();
    applyViewer(data.profile);
    if (!data.profile.profileCompleted || params.has("setup")) state.tab = "profile";
    await loadCampusData(version);
    if (version !== bootVersion) return;
    $("#authScreen").hidden = true;
    $("#appShell").hidden = false;
    updateChrome();
    renderCurrent();
  } catch (error) {
    if (version !== bootVersion) return;
    if (!navigator.onLine || error instanceof TypeError) return showOffline();
    showAuthentication(error.message || "WoxRadar could not start.");
  }
}

async function loadCampusData(version = bootVersion) {
  const results = await Promise.allSettled([
    request("/api/posts"),
    request("/api/circles"),
    request("/api/requests")
  ]);
  if (version !== bootVersion) return;
  campusListsLoaded = results[0].status === "fulfilled" && results[0].value.storage === "supabase"
    && results[1].status === "fulfilled" && results[1].value.storage === "supabase";
  if (results[0].status === "fulfilled" && results[0].value.posts) {
    sharedDataAvailable = results[0].value.storage !== "browser";
    if (sharedDataAvailable) state.customPosts = results[0].value.posts.map(post => ({ ...post, tags: Array.isArray(post.tags) ? post.tags : JSON.parse(post.tags || "[]") }));
  }
  if (results[1].status === "fulfilled") {
    const data = results[1].value;
    if (data.storage !== "browser") {
      state.customCircles = (data.circles || []).map(circle => ({ ...circle, creator: circle.creatorName, members: circle.memberCount }));
      state.joinedCircles = (data.memberships || []).filter(item => item.state === "accepted").map(item => item.circleId);
      state.pendingCircles = (data.memberships || []).filter(item => item.state === "pending").map(item => item.circleId);
    }
  }
  if (results[2].status === "fulfilled") {
    const data = results[2].value;
    if (data.storage !== "browser") {
      state.requests = [...(data.incoming || []), ...(data.outgoing || [])].map(item => ({
        ...item, person: item.direction === "incoming" ? item.senderName : item.recipientName,
        initials: (item.direction === "incoming" ? item.senderName : item.recipientName).split(/\s+/).map(part => part[0]).join("").slice(0,2).toUpperCase(),
        activity: item.activityTitle, message: item.openingMessage, status: item.state,
        shared: item.direction === "incoming" ? item.recipientSharedContact : item.senderSharedContact
      }));
    }
  }
}

function save() {
  if (!reviewerMode) {
    const { tab, filter, query } = state;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ tab, filter, query })); } catch {}
  }
  updateChrome();
}

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function icon(name, className = "") {
  const paths = {
    compass: '<circle cx="12" cy="12" r="9"></circle><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"></path>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"></path>',
    messages: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z"></path>',
    user: '<circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path>',
    chart: '<path d="M4 19V9M10 19V5M16 19v-7M22 19V3"></path>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7Z"></path><path d="M22 2 11 13"></path>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"></path>',
    upRight: '<path d="M7 17 17 7M7 7h10v10"></path>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M16 3v4M8 3v4M3 11h18"></path>',
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="2"></circle>',
    comment: '<path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z"></path>',
    plus: '<path d="M12 5v14M5 12h14"></path>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3"></path>',
    globe: '<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path>',
    check: '<path d="m5 12 4 4L19 6"></path>',
    clock: '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
    contact: '<path d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"></path><circle cx="12" cy="8" r="3"></circle><path d="M7 18a5 5 0 0 1 10 0"></path>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"></path><path d="m9 12 2 2 4-4"></path>',
    target: '<circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="5"></circle><circle cx="12" cy="12" r="1"></circle>',
    back: '<path d="M19 12H5M11 18l-6-6 6-6"></path>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"></path><path d="M7 3v6h9V3M8 21v-8h8v8"></path>',
    eyeOff: '<path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.2A10.6 10.6 0 0 1 12 4c7 0 10 8 10 8a16.2 16.2 0 0 1-2.1 3.2M6.6 6.6C3.5 8.6 2 12 2 12s3 8 10 8a9.6 9.6 0 0 0 3.4-.6"></path>',
    x: '<path d="m6 6 12 12M18 6 6 18"></path>'
  };
  return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.compass}</svg>`;
}

const navItems = [
  ["explore", "compass", "Explore"],
  ["circles", "users", "Circles"],
  ["matches", "users", "Find people"],
  ["requests", "messages", "Requests"],
  ["profile", "user", "My profile"],
  ["impact", "chart", "Your activity"]
];

function allPosts() { return sharedDataAvailable ? state.customPosts : [...state.customPosts, ...basePosts]; }
function allCircles() { return sharedDataAvailable ? state.customCircles : [...state.customCircles, ...baseCircles]; }
function selectedPost() { return allPosts().find(post => post.id === state.selectedActivity) || allPosts()[0]; }

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function hero(kicker, title, copy, actions = "", stat = "") {
  return `
    <section class="hero">
      <div class="hero-content">
        <p class="eyebrow">${esc(kicker)}</p>
        <h1>${esc(title)}</h1>
        <p class="hero-copy">${esc(copy)}</p>
        ${actions ? `<div class="hero-actions">${actions}</div>` : ""}
      </div>
      <span class="radar-ring" aria-hidden="true"></span>
      ${stat ? `<div class="hero-stat">${stat}</div>` : ""}
    </section>`;
}

function renderNav() {
  const pendingCount = state.requests.filter(item => item.status === "pending").length;
  const acceptedCircles = state.joinedCircles.length;
  const mobileLabels = { matches: "People", profile: "Profile", impact: "Activity" };
  const markup = mobile => navItems.map(([id, iconName, label]) => {
    const count = id === "requests" ? pendingCount : id === "circles" ? acceptedCircles : 0;
    return `<button class="nav-item ${state.tab === id ? "active" : ""}" type="button" data-nav="${id}" aria-label="${label}" ${state.tab === id ? 'aria-current="page"' : ""}>
      ${icon(iconName)}<span>${mobile ? mobileLabels[id] || label : label}</span>${count ? `<span class="nav-count">${count}</span>` : ""}
    </button>`;
  }).join("");
  $("#desktopNav").innerHTML = markup(false);
  $("#mobileNav").innerHTML = markup(true);
  $$("[data-nav]").forEach(button => button.addEventListener("click", () => switchTab(button.dataset.nav)));
}

function updateChrome() {
  const pendingCount = state.requests.filter(item => item.status === "pending").length;
  const badge = $("#requestBadge");
  badge.textContent = pendingCount;
  badge.hidden = pendingCount === 0;
  $("#weeklyCount").textContent = state.requests.length;
  $("#globalSearch").value = state.query;
  renderNav();
}

function switchTab(tab) {
  state.tab = tab;
  save();
  renderCurrent();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderCurrent() {
  const renderers = {
    explore: renderExplore,
    circles: renderCircles,
    matches: renderMatches,
    requests: renderRequests,
    profile: renderProfile,
    impact: renderImpact
  };
  (renderers[state.tab] || renderExplore)();
  if (state.tab === "matches" && sharedDataAvailable) refreshMatches().then(() => renderMatches()).catch(error => showToast(error.message));
}

function typeClass(type) { return "type-" + type.toLowerCase(); }

function renderExplore() {
  const posts = allPosts();
  const query = state.query.trim().toLowerCase();
  const filtered = posts.filter(post => {
    const matchesType = state.filter === "All" || post.type === state.filter;
    const haystack = `${post.title} ${post.detail} ${post.tags.join(" ")} ${post.place}`.toLowerCase();
    return matchesType && haystack.includes(query);
  });

  const actions = `
    <button class="btn btn-primary" type="button" id="heroFind">${icon("users")} Find people</button>
    <button class="btn btn-ghost-light" type="button" id="openComposer">${icon("send")} Post something</button>`;
  const stat = `<strong>${posts.length}</strong><small>open campus posts</small>`;

  $("#workspace").innerHTML = `<div class="view-stack">
    ${hero("Woxsen University", "Do more than notice what is happening.", "Find the next campus activity that fits you, then make it easier to show up with someone new.", actions, stat)}
    <div class="section-heading">
      <div><p>Today at Woxsen</p><h2>Explore with a reason to act</h2></div>
      ${campusListsLoaded && "serviceWorker" in navigator ? '<button class="btn btn-outline" type="button" id="saveOffline">Save for offline</button>' : ""}
      <div class="filter-row">
        ${["All", "Activity", "Opportunity", "Exchange", "Gig"].map(item =>
          `<button class="filter-chip ${state.filter === item ? "active" : ""}" type="button" data-filter="${item}">${item}</button>`
        ).join("")}
      </div>
    </div>
    ${filtered.length ? `<div class="post-grid">${filtered.map(postCard).join("")}</div>` : `
      <section class="empty-state">${icon("compass")}<h2>No posts match this search</h2><p>Try another keyword or clear the filters to see everything happening around campus.</p><button class="btn btn-outline" type="button" id="clearSearch">Clear search</button></section>`}
  </div>`;

 $("#heroFind").addEventListener("click", () => {
    const activity = posts.find(post => post.type === "Activity");
    if (!activity) return showToast("No open activity is available for matching yet.");
    state.selectedActivity = activity.id;
    switchTab("matches");
  });
  $("#openComposer").addEventListener("click", openComposer);
  $("#saveOffline")?.addEventListener("click", saveOfflineCampus);
  $("#clearSearch")?.addEventListener("click", () => {
    state.query = ""; state.filter = "All"; save(); renderExplore();
  });
  $$("[data-filter]").forEach(button => button.addEventListener("click", () => {
    state.filter = button.dataset.filter; save(); renderExplore();
  }));
  $$("[data-open-post]").forEach(button => button.addEventListener("click", () => {
    openPost(allPosts().find(post => post.id === button.dataset.openPost));
  }));
  $$("[data-react]").forEach(button => button.addEventListener("click", async () => {
    const key = `${button.dataset.react}:${button.dataset.emoji}`;
    if (!sharedDataAvailable) {
      state.reactions[key] = !state.reactions[key];
      save(); renderExplore();
      return;
    }
    try {
      const data = await request("/api/interactions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "reaction", postId: button.dataset.react, emoji: button.dataset.emoji }) });
      state.reactions[key] = Boolean(data.summaries?.[button.dataset.react]?.myReactions?.includes(button.dataset.emoji));
      save(); renderExplore();
    } catch (error) { showToast(error.message); }
  }));
  $$("[data-comments]").forEach(button => button.addEventListener("click", () => openComments(button.dataset.comments)));
  $$("[data-match-post]").forEach(button => button.addEventListener("click", () => {
    state.selectedActivity = button.dataset.matchPost; save(); switchTab("matches");
  }));
}

function postCard(post) {
  const emojis = ["👍", "❤️", "🎉", "🤝"];
  const comments = state.comments[post.id] || [];
  return `<article class="post-card">
    <div class="card-top">
      <span class="type-chip ${typeClass(post.type)}">${esc(post.type)}</span>
      <button class="open-card" type="button" data-open-post="${post.id}" aria-label="Open ${esc(post.title)}">${icon("upRight")}</button>
    </div>
    <h3>${esc(post.title)}</h3>
    <p class="card-description">${esc(post.detail)}</p>
    <div class="post-meta">
      <span>${icon("calendar")} ${esc(post.time)}</span>
      <span>${icon("pin")} ${esc(post.place)}</span>
    </div>
    <div class="tag-list">${post.tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join("")}</div>
    <div class="card-bottom">
      <div class="reaction-row">
        ${emojis.map(emoji => {
          const active = state.reactions[`${post.id}:${emoji}`];
          return `<button class="reaction-button ${active ? "active" : ""}" type="button" data-react="${post.id}" data-emoji="${emoji}" aria-label="React ${emoji}">${emoji}${active ? " 1" : ""}</button>`;
        }).join("")}
        <button class="comment-button" type="button" data-comments="${post.id}">${icon("comment")} ${comments.length} comments</button>
      </div>
      ${post.type === "Activity"
        ? `<button class="btn btn-outline wide" type="button" data-match-post="${post.id}">${post.count || 1} people looking for company ${icon("arrow")}</button>`
        : `<button class="btn btn-outline wide" type="button" data-open-post="${post.id}">View details ${icon("arrow")}</button>`}
    </div>
  </article>`;
}

function renderCircles() {
  const circles = allCircles();
  const actions = `<button class="btn btn-primary" type="button" id="createCircle">${icon("plus")} Create circle</button>`;
  $("#workspace").innerHTML = `<div class="view-stack">
    ${hero("Circles", "Belong around an interest, not just a classroom.", "Join open communities instantly or request access to smaller private groups. Only accepted memberships can become match reasons.", actions)}
    <div class="circle-summary">
      <span class="summary-pill"><strong>${state.joinedCircles.length}</strong> joined</span>
      <span class="summary-pill"><strong>${state.pendingCircles.length}</strong> pending</span>
    </div>
    <div class="section-heading"><div><p>Discover communities</p><h2>Public and private circles</h2></div></div>
    <div class="circle-grid">
      ${circles.map(circle => {
        const joined = state.joinedCircles.includes(circle.id);
        const pending = state.pendingCircles.includes(circle.id);
        return `<article class="circle-card">
          <div class="card-top">
            <span class="privacy-chip privacy-${circle.visibility}">${icon(circle.visibility === "public" ? "globe" : "lock")} ${circle.visibility === "public" ? "Public" : "Private"}</span>
            <span class="tag">${esc(circle.category)}</span>
          </div>
          <h3>${esc(circle.name)}</h3>
          <p class="card-description">${esc(circle.description)}</p>
          <small>Created by ${esc(circle.creator)}</small>
          <div class="circle-footer">
            <span>${icon("users")} <strong>${circle.members + (joined ? 1 : 0)}</strong> members</span>
            <button class="btn ${joined || pending ? "btn-outline" : "btn-dark"}" type="button" data-circle="${circle.id}">
              ${joined ? "Leave" : pending ? "Request pending" : circle.visibility === "public" ? icon("plus") + " Join" : icon("lock") + " Request access"}
            </button>
          </div>
        </article>`;
      }).join("")}
    </div>
    <section class="content-card">
      <p class="eyebrow" style="color:#7b6994">Member approvals</p>
      <h2 style="margin-top:.5rem">Private access requests</h2>
      <p>No pending requests in your private circles. Any accepted member can review a request.</p>
    </section>
  </div>`;

  $("#createCircle").addEventListener("click", openCircleComposer);
  $$("[data-circle]").forEach(button => button.addEventListener("click", async () => {
    const circle = circles.find(item => item.id === button.dataset.circle);
    const joined = state.joinedCircles.includes(circle.id);
    const pending = state.pendingCircles.includes(circle.id);
    if (pending) return showToast("This access request is already pending.");
    if (!sharedDataAvailable) {
      if (joined) state.joinedCircles = state.joinedCircles.filter(id => id !== circle.id);
      else if (circle.visibility === "private") state.pendingCircles.push(circle.id);
      else state.joinedCircles.push(circle.id);
      save(); renderCircles();
      showToast(joined ? `You left ${circle.name}.` : circle.visibility === "private" ? "Private-circle request sent." : `Joined ${circle.name}.`);
      return;
    }
    try {
      await request("/api/circles/membership", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: joined ? "leave" : circle.visibility === "private" ? "request" : "join", circleId: circle.id }) });
      await loadCampusData(); save(); renderCircles();
      showToast(joined ? `You left ${circle.name}.` : circle.visibility === "private" ? "Private-circle request sent." : `Joined ${circle.name}.`);
    } catch (error) { showToast(error.message); }
  }));
}

function renderMatches() {
  const activity = selectedPost();
  if (!activity || activity.type !== "Activity") {
    $("#workspace").innerHTML = `<div class="view-stack">${hero("Activity buddy", "Choose an activity first", "Matching is available only for open activity posts.")}<section class="empty-state">${icon("users")}<h2>No activity selected</h2><p>Open an activity from Explore, then choose who you would like to go with.</p><button class="btn btn-dark" type="button" id="browseActivities">Browse activities ${icon("arrow")}</button></section></div>`;
    $("#browseActivities").addEventListener("click", () => switchTab("explore"));
    return;
  }
  const joined = state.matchingJoined;
  const candidates = sharedDataAvailable ? liveMatches : matchCandidates;
  const actions = `<button class="btn btn-ghost-light" type="button" id="chooseActivity">${icon("back")} Choose another activity</button>`;
  $("#workspace").innerHTML = `<div class="view-stack">
    ${hero("Activity buddy", `People to meet at ${activity.title}`, "Candidates opt in, pass both students’ discovery settings and share a comfortable meeting format.", actions)}
    ${!state.profile.discovery ? `
      <section class="callout warning"><h2>Discovery is paused</h2><p>Turn discovery back on in your profile before joining an activity matching pool.</p><button class="btn btn-outline" type="button" id="openProfile" style="margin-top:.8rem">Open profile</button></section>
    ` : !joined ? `
      <section class="callout"><h2>Join this activity’s matching pool</h2><p>Only other students who also opt into this activity can be suggested. You can leave at any time.</p><button class="btn btn-dark" type="button" id="joinMatching" style="margin-top:.8rem">${icon("users")} I want someone to go with</button></section>
    ` : `
      <div class="match-header">
        <div><p>${candidates.length + 1} eligible in this pool</p><h2>Eligible people, ranked by context</h2></div>
        <button class="btn btn-outline" type="button" id="leaveMatching">${icon("x")} Leave matching</button>
      </div>
      <div class="person-list">
        ${candidates.length ? candidates.map((person, index) => personCard(person, index)).join("") : '<section class="empty-state"><h2>No other students have joined yet</h2><p>Your place is saved. Check again after another verified student opts in.</p></section>'}
      </div>
    `}
  </div>`;

  $("#chooseActivity")?.addEventListener("click", () => switchTab("explore"));
  $("#openProfile")?.addEventListener("click", () => switchTab("profile"));
  $("#joinMatching")?.addEventListener("click", async () => {
    try { if (sharedDataAvailable) await request("/api/matches", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({postId:activity.id}) }); state.matchingJoined = true; await refreshMatches(); save(); renderMatches(); showToast("You joined this activity’s matching pool."); } catch(error) { showToast(error.message); }
  });
  $("#leaveMatching")?.addEventListener("click", async () => {
    try { if (sharedDataAvailable) await request("/api/matches", { method:"DELETE", headers:{"Content-Type":"application/json"}, body:JSON.stringify({postId:activity.id}) }); state.matchingJoined = false; liveMatches=[]; save(); renderMatches(); showToast("You left this matching pool."); } catch(error) { showToast(error.message); }
  });
  $$("[data-invite]").forEach(button => button.addEventListener("click", () => sendInvite(button.dataset.invite)));
}

function personCard(person, index) {
  const existing = state.requests.find(item => item.personId === person.id && item.direction === "outgoing" && item.status === "pending");
  return `<article class="person-card">
    <span class="person-avatar">${person.initials}</span>
    <div class="person-main">
      <div class="person-title">
        <h3>${esc(person.name)}</h3>
        ${index === 0 ? '<span class="micro-chip strong-chip">Strongest context</span>' : ""}
      </div>
      <p class="person-subtitle">${esc(person.course)} · Year ${person.year} · ${esc(person.school)}</p>
      <div class="reasons">${person.reasons.map(reason => `<span class="reason">${icon("check")} ${esc(reason)}</span>`).join("")}</div>
      <label class="message-label">Your first message
        <textarea id="message-${person.id}" maxlength="240">${esc(person.starter)}</textarea>
      </label>
    </div>
    <button class="btn btn-dark" type="button" data-invite="${person.id}" ${existing ? "disabled" : ""}>${existing ? icon("check") + " Sent" : icon("send") + " Invite"}</button>
  </article>`;
}

async function refreshMatches() {
  if (!sharedDataAvailable) return;
  const activity = selectedPost();
  if (!activity || activity.type !== "Activity") {
    state.matchingJoined = false;
    liveMatches = [];
    return;
  }
  const data = await request(`/api/matches?postId=${encodeURIComponent(activity.id)}`);
  state.matchingJoined = Boolean(data.viewerOptedIn);
  liveMatches = (data.matches || []).map(person => ({ id:person.userId, name:person.displayName, initials:person.initials, course:person.course || "Course not shared", year:person.year || "—", school:person.school || "Woxsen University", reasons:person.reasons || ["Both opted into this activity"], starter:person.conversationStarter || "What are you hoping to do at this activity?" }));
}

async function sendInvite(personId) {
  const person = (sharedDataAvailable ? liveMatches : matchCandidates).find(item => item.id === personId);
  if (!person) return;
  const message = $(`#message-${personId}`)?.value.trim() || person.starter;
  if (sharedDataAvailable) {
    try { await request("/api/requests", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({recipientUserId:personId,postId:selectedPost().id,openingMessage:message}) }); await loadCampusData(); save(); renderMatches(); showToast(`Invitation sent to ${person.name}.`); } catch(error) { showToast(error.message); }
    return;
  }
  state.requests.unshift({
    id: "r-" + Date.now(),
    personId,
    person: person.name,
    initials: person.initials,
    activity: selectedPost().title,
    message,
    direction: "outgoing",
    status: "pending",
    shared: false,
    created: Date.now()
  });
  save(); renderMatches(); showToast(`Invitation sent to ${person.name}.`);
}

function renderRequests() {
  const incoming = state.requests.filter(item => item.direction === "incoming");
  const outgoing = state.requests.filter(item => item.direction === "outgoing");
  $("#workspace").innerHTML = `<div class="view-stack">
    ${hero("Your introductions", "Keep the first step low pressure.", "Accept or decline privately. College email and social contacts stay private until both people choose to share.")}
    ${state.requests.length === 0 ? `
      <section class="empty-state">${icon("users")}<h2>No invitations yet</h2><p>Start with an activity, then invite someone who has also chosen to join it.</p><button class="btn btn-outline" type="button" id="requestExplore">Explore activities ${icon("arrow")}</button></section>
    ` : `
      ${requestGroup("Incoming", "You decide whether this introduction moves forward.", incoming)}
      ${requestGroup("Sent by you", "The other student can answer without pressure.", outgoing)}
      <section class="callout"><div style="display:flex;gap:.7rem">${icon("shield")}<div><h2>Designed for consent</h2><p>Pending requests can be declined or cancelled. Contacts stay hidden unless both students choose to share.</p></div></div></section>
    `}
  </div>`;
  $("#requestExplore")?.addEventListener("click", () => switchTab("explore"));
  $$("[data-request-action]").forEach(button => button.addEventListener("click", async () => {
    const item = state.requests.find(request => request.id === button.dataset.requestId);
    const action = button.dataset.requestAction;
    if (!item) return;
    const serverAction = action === "share" ? (item.shared ? "revoke-contact" : "share-contact") : action;
    if (!sharedDataAvailable) {
      if (action === "accept") item.status = "accepted";
      if (action === "decline") item.status = "declined";
      if (action === "cancel") item.status = "cancelled";
      if (action === "share") item.shared = !item.shared;
      save(); renderRequests(); showToast("Invitation updated.");
      return;
    }
    try {
      await request("/api/requests", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestId: item.id, action: serverAction }) });
      await loadCampusData(); save(); renderRequests(); showToast("Invitation updated.");
    } catch (error) { showToast(error.message); }
  }));
}

function requestGroup(title, copy, requests) {
  if (!requests.length) return "";
  return `<section class="view-stack" style="gap:.75rem">
    <div class="section-heading"><div><h2>${title}</h2><p>${copy}</p></div></div>
    <div class="request-list">${requests.map(requestCard).join("")}</div>
  </section>`;
}

function requestCard(request) {
  const statusClass = request.status === "accepted" ? "status-accepted" : request.status === "pending" ? "status-pending" : "status-declined";
  const statusIcon = request.status === "accepted" ? "check" : request.status === "pending" ? "clock" : "x";
  return `<article class="request-card">
    <div class="request-layout">
      <span class="request-icon">${icon("messages")}</span>
      <div class="request-body">
        <span class="status-chip ${statusClass}">${icon(statusIcon)} ${esc(request.status[0].toUpperCase() + request.status.slice(1))}</span>
        <h3>${request.direction === "incoming" ? esc(request.person) + " invited you" : "Invitation to " + esc(request.person)}</h3>
        <p>${esc(request.activity)}</p>
        <blockquote class="quote">${esc(request.message)}</blockquote>
      </div>
      <div class="request-actions">
        ${request.status === "pending" && request.direction === "incoming" ? `
          <button class="btn btn-outline" type="button" data-request-action="decline" data-request-id="${request.id}">Decline</button>
          <button class="btn btn-dark" type="button" data-request-action="accept" data-request-id="${request.id}">Accept</button>
        ` : ""}
        ${request.status === "pending" && request.direction === "outgoing" ? `
          <button class="btn btn-outline" type="button" data-request-action="cancel" data-request-id="${request.id}">Cancel</button>
        ` : ""}
      </div>
    </div>
    ${request.status === "accepted" ? `
      <div class="callout" style="margin-top:1rem">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:.8rem;flex-wrap:wrap">
          <div><strong>Optional contact exchange</strong><p>${request.shared ? "You chose to share. Waiting for the other student." : "Contacts remain hidden until both students opt in."}</p></div>
          <button class="btn ${request.shared ? "btn-outline" : "btn-primary"}" type="button" data-request-action="share" data-request-id="${request.id}">${request.shared ? "Stop sharing" : icon("contact") + " Share my contacts"}</button>
        </div>
      </div>
    ` : ""}
  </article>`;
}

function renderProfile() {
  const step = state.profileStep;
  const section = profileSections[step];
  const tabs = profileSections.map((item, index) =>
    `<button class="step-tab ${index === step ? "active" : ""}" type="button" data-profile-step="${index}">${index + 1}. ${item.name}</button>`
  ).join("");
  const profileHero = `<section class="hero profile-hero">
    <div class="hero-content"><p class="eyebrow">Your WoxRadar introduction</p><h1>${section.name}</h1><p class="hero-copy">Fourteen clear questions, split into four quick sections. There are no right answers, and optional matching details stay private.</p><nav class="step-tabs" aria-label="Profile sections">${tabs}</nav></div>
  </section>`;

  $("#workspace").innerHTML = `<div class="view-stack">
    ${profileHero}
    <div class="progress-dots">${profileSections.map((_, index) => `<span class="${index <= step ? "done" : ""}"></span>`).join("")}</div>
    ${profileStepContent(step, section)}
    <div class="profile-actions">
      <button class="btn btn-outline" type="button" id="profileBack" ${step === 0 ? "disabled" : ""}>${icon("back")} Back</button>
      <div class="action-cluster">
        <button class="btn btn-outline" type="button" id="saveDraft">${icon("save")} Save draft</button>
      <button class="btn btn-dark" type="button" id="profileNext">${step === 4 ? icon("check") + " Finish introduction" : "Save & continue " + icon("arrow")}</button>
      </div>
    </div>
    <section class="content-card">
      <h2>Discovery and blocked students</h2>
      <p>Pause discovery whenever you want. Pending invitations remain visible, but you will not appear in new matches.</p>
      <button class="btn btn-outline" type="button" id="toggleDiscovery">${icon("eyeOff")} ${state.profile.discovery ? "Pause discovery" : "Resume discovery"}</button>
    </section>
  </div>`;

  $$("[data-profile-step]").forEach(button => button.addEventListener("click", () => {
    captureProfileFields(); state.profileStep = Number(button.dataset.profileStep); save(); renderProfile();
  }));
  $$("[data-choice]").forEach(button => button.addEventListener("click", () => {
    const key = button.dataset.choiceKey;
    const value = button.dataset.choice;
    const selected = state.answers[key] || [];
    const max = Number(button.dataset.choiceMax || 1);
    state.answers[key] = selected.includes(value) ? selected.filter(item => item !== value) : [...selected, value].slice(-max);
    save(); renderProfile();
  }));
  $("#profileBack").addEventListener("click", () => {
    captureProfileFields(); state.profileStep = Math.max(0, step - 1); save(); renderProfile();
  });
  $("#saveDraft").addEventListener("click", async () => {
    captureProfileFields();
    try { await saveProfile("draft"); showToast("Draft saved securely."); }
    catch (error) { showToast(error.message); }
  });
  $("#profileNext").addEventListener("click", async () => {
    captureProfileFields();
    if (step < profileSections.length - 1) state.profileStep += 1;
    try {
      await saveProfile(step === profileSections.length - 1 ? "complete" : "draft");
      renderProfile();
      showToast(step === profileSections.length - 1 ? "Introduction completed." : "Profile section saved.");
    } catch (error) { showToast(error.message); }
  });
  $("#toggleDiscovery").addEventListener("click", async () => {
    state.profile.discovery = !state.profile.discovery;
    try { await saveProfile("draft"); renderProfile(); showToast(state.profile.discovery ? "Discovery resumed." : "Discovery paused."); }
    catch (error) { state.profile.discovery = !state.profile.discovery; showToast(error.message); }
  });
  ["profileDiscovery", "shareInterests", "languageMatching"].forEach(id => {
    $(`#${id}`)?.addEventListener("change", event => {
      const key = id === "profileDiscovery" ? "discovery" : id === "shareInterests" ? "shareInterests" : "languageMatching";
      state.profile[key] = event.target.checked; save();
    });
  });
}

function profileStepContent(step, section) {
  if (step === 0) {
    return `<section class="content-card">
      <h2>${section.title}</h2><p>${section.copy}</p>
      <div class="form-grid">
        <label class="field">1. What should people call you?<input id="profileName" value="${esc(state.profile.name)}" maxlength="70"></label>
        <label class="field">2. Which course are you doing?<input id="profileCourse" value="${esc(state.profile.course)}"></label>
        <label class="field">3. Which year are you in?
          <select id="profileYear">${["1","2","3","4","5"].map(item => `<option value="${item}" ${state.profile.year === item ? "selected" : ""}>Year ${item}</option>`).join("")}</select>
        </label>
      </div>
      <div class="callout" style="margin-top:1rem">
        <strong>College email · ${state.profile.verified ? "Verified" : "Not verified"}</strong>
        <p>${esc(state.profile.email)}</p>
      </div>
      <div class="form-grid">
        <label class="field">4. Add a social account (required)<input id="profileSocial" value="${esc(state.profile.social)}" placeholder="@yourhandle" required></label>
      </div>
      <p>Social contacts stay private until both students choose to share.</p>
    </section>`;
  }
  if (step > 0 && step < profileSections.length - 1) {
    return `<section class="content-card">
      <h2>${section.title}</h2><p>${section.copy}</p>
      <div class="question-stack">${section.questions.map(question => {
        const selected = state.answers[question.key] || [];
        return `<section class="question-block"><h3>${question.label}</h3><div class="choice-grid">${question.choices.map(choice => `
          <button class="choice ${selected.includes(choice) ? "selected" : ""}" type="button" data-choice-key="${question.key}" data-choice-max="${question.max}" data-choice="${esc(choice)}">${esc(choice)}</button>
        `).join("")}</div></section>`;
      }).join("")}</div>
    </section>`;
  }
  return `<section class="content-card">
    <h2>${section.title}</h2><p>${section.copy}</p>
    <dl class="review-grid">
      <div><dt>Campus</dt><dd>${esc(state.profile.name)} · ${esc(state.profile.course)} · Year ${esc(state.profile.year)}</dd></div>
      <div><dt>College email</dt><dd>${state.profile.verified ? "Verified" : "Not verified"}</dd></div>
      <div><dt>Entertainment</dt><dd>${esc([...(state.answers["11"] || []), ...(state.answers["17"] || []), ...(state.answers["16"] || [])].join(", ") || "Not answered")}</dd></div>
      <div><dt>Interests & plans</dt><dd>${esc([...(state.answers["29"] || []), ...(state.answers["31"] || []), ...(state.answers["35"] || [])].join(", ") || "Not answered")}</dd></div>
      <div><dt>Communication</dt><dd>${esc([...(state.answers["43"] || []), ...(state.answers["52"] || []), ...(state.answers["34"] || []), ...(state.answers["56"] || [])].join(", ") || "Not answered")}</dd></div>
      <div><dt>Private contact</dt><dd>${esc(state.profile.social || "Not added")}</dd></div>
    </dl>
  </section>
  <section class="content-card">
    <h2>Your choices, your privacy</h2>
    <p>Gender, background, communication answers and contacts are never displayed on match cards.</p>
    <label class="consent"><input id="profileDiscovery" type="checkbox" ${state.profile.discovery ? "checked" : ""}>Let verified students discover me in activities I join</label>
    <label class="consent"><input id="shareInterests" type="checkbox" ${state.profile.shareInterests ? "checked" : ""}>Use selected entertainment and hobbies as shared reasons</label>
    <label class="consent"><input id="languageMatching" type="checkbox" ${state.profile.languageMatching ? "checked" : ""}>Use my chatting languages for matching</label>
  </section>`;
}

function captureProfileFields() {
  if ($("#profileName")) state.profile.name = $("#profileName").value.trim() || state.profile.name;
  if ($("#profileCourse")) state.profile.course = $("#profileCourse").value.trim();
  if ($("#profileYear")) state.profile.year = $("#profileYear").value;
  if ($("#profileSocial")) state.profile.social = $("#profileSocial").value.trim();
}

function profilePayload(intent = "draft") {
  const social = state.profile.social.toLowerCase();
  const platform = social.includes("linkedin.com") ? "LinkedIn" : social.includes("snapchat.com") ? "Snapchat" : social.includes("threads.") ? "Threads" : social.startsWith("https://") && !social.includes("instagram.com") ? "Other" : "Instagram";
  const socialContacts = state.profile.social ? [{ platform, value: state.profile.social }] : [];
  const previous = viewer?.preferences || {};
  const currentAnswers = Object.fromEntries(
    profileSections.flatMap(section => section.questions || []).map(question => [question.key, state.answers[question.key] || []])
  );
  return {
    displayName: state.profile.name,
    school: state.profile.school,
    course: state.profile.course,
    year: state.profile.year,
    interests: (state.answers["31"] || []).map(value => ({
      "Sports/fitness": "Sports", Photography: "Photography", "Art/design": "Design",
      "Singing/instruments": "Music", "Coding/making": "Coding"
    })[value]).filter(Boolean),
    skills: viewer?.skills || [],
    availability: viewer?.availability?.length ? viewer.availability : ["Friday evening"],
    meetingFormats: viewer?.meetingFormats?.length ? viewer.meetingFormats : ["Small group"],
    discoveryScope: viewer?.discoveryScope || "all",
    discoveryEnabled: state.profile.discovery,
    socialContacts,
    onboardingStep: state.profileStep,
    preferences: {
      ...previous,
      shareEntertainment: state.profile.shareInterests,
      languageMatchingOptIn: state.profile.languageMatching,
      answers: { ...(previous.answers || {}), ...currentAnswers },
      goals: previous.goals || [], learnNext: previous.learnNext || [], socialEnergy: previous.socialEnergy || "",
      planStyle: previous.planStyle || "", groupSize: previous.groupSize || "", topics: previous.topics || [],
      icebreakerPrompt: previous.icebreakerPrompt || "", icebreakerAnswer: previous.icebreakerAnswer || "",
      shareIcebreaker: Boolean(previous.shareIcebreaker)
    },
    intent
  };
}

async function saveProfile(intent = "draft") {
  const data = await request("/api/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profilePayload(intent))
  });
  applyViewer(data.profile);
  save();
}

function renderImpact() {
  const reactionTotal = Object.values(state.reactions).filter(Boolean).length;
  const commentTotal = Object.values(state.comments).reduce((sum, comments) => sum + comments.length, 0);
  const accepted = state.requests.filter(item => item.status === "accepted").length;
  const targets = [
    ["Completed profiles", state.profileStep === 4 ? 1 : 0, 1],
    ["Joined activity matching", state.matchingJoined ? 1 : 0, 1],
    ["Real invitations", state.requests.length, 3],
    ["Accepted introductions", accepted, 2],
    ["Campus interactions", reactionTotal + commentTotal, 5]
  ];
  const actions = state.requests.length + reactionTotal + commentTotal + state.joinedCircles.length;
  $("#workspace").innerHTML = `<div class="view-stack">
    ${hero("Your activity", "Measure useful connections, not vanity.", "See how your participation, invitations and conversations are progressing.")}
    <section class="metric-grid">
      ${metricCard("users", state.joinedCircles.length + (state.matchingJoined ? 1 : 0), "Active participation")}
      ${metricCard("check", state.requests.length ? Math.round(accepted / state.requests.length * 100) + "%" : "—", "Invitation acceptance")}
      ${metricCard("shield", actions, "Your actions")}
    </section>
    <section class="content-card">
      <div style="display:flex;align-items:center;gap:.65rem">${icon("target")}<div><h2>Connection goals</h2><p style="margin:.2rem 0 0">A simple view of the actions that turn activity into useful campus connections.</p></div></div>
      <div class="target-list">
        ${targets.map(([label, value, target], index) => `<div class="target-row">
          <span class="target-number ${value >= target ? "done" : ""}">${value >= target ? icon("check") : index + 1}</span>
          <div><div class="target-label"><strong>${label}</strong><span>${value}/${target}</span></div><div class="target-bar"><div class="target-fill" style="width:${Math.min(100, value / target * 100)}%"></div></div></div>
        </div>`).join("")}
      </div>
    </section>
    <section class="callout"><h2>Your privacy</h2><p>Contact details remain private until both students choose to exchange them.</p></section>
  </div>`;
}

function metricCard(iconName, value, label) {
  return `<article class="metric-card"><span class="metric-icon">${icon(iconName)}</span><strong>${value}</strong><p>${label}</p></article>`;
}

function openModal(markup) {
  $("#modalContent").innerHTML = markup;
  $("#appModal").showModal();
}

function closeModal() { $("#appModal").close(); }

function openPost(post) {
  if (!post) return;
  openModal(`<div class="modal-head"><span class="type-chip ${typeClass(post.type)}">${esc(post.type)}</span><h2 style="margin-top:.8rem">${esc(post.title)}</h2><p>${esc(post.detail)}</p></div>
    <div class="post-meta" style="margin-top:1rem"><span>${icon("calendar")} ${esc(post.time)}</span><span>${icon("pin")} ${esc(post.place)}</span></div>
    <div class="tag-list">${post.tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join("")}</div>
    <div class="modal-actions"><button class="btn btn-outline" type="button" data-modal-close>Close</button>${post.type === "Activity" ? `<button class="btn btn-dark" type="button" id="detailMatch">${icon("users")} Find people</button>` : ""}</div>`);
  $("[data-modal-close]").addEventListener("click", closeModal);
  $("#detailMatch")?.addEventListener("click", () => {
    state.selectedActivity = post.id; save(); closeModal(); switchTab("matches");
  });
}

async function openComments(postId) {
  const post = allPosts().find(item => item.id === postId);
  let comments = state.comments[postId] || [];
  if (sharedDataAvailable) {
    try { comments = (await request(`/api/interactions?postId=${encodeURIComponent(postId)}`)).comments || []; }
    catch (error) { showToast(error.message); }
  }
  openModal(`<div class="modal-head"><h2>Comments</h2><p>${esc(post.title)}</p></div>
    <div class="comment-list">
      ${comments.length ? comments.map(comment => `<article class="comment"><span class="person-avatar">${esc(comment.authorInitials || "CM")}</span><div><strong>${esc(comment.authorName || "Campus member")}</strong><p>${esc(comment.body)}</p></div></article>`).join("") : `<section class="empty-state" style="padding:1.5rem">${icon("comment")}<h2>Start the conversation</h2><p>Ask a useful question or share something others should know.</p></section>`}
    </div>
    <form class="modal-form" id="commentForm">
      <label class="field">Add a comment<textarea id="commentText" required maxlength="400" placeholder="Write your comment…"></textarea></label>
      <div class="modal-actions"><button class="btn btn-outline" type="button" data-modal-close>Cancel</button><button class="btn btn-dark" type="submit">${icon("send")} Comment</button></div>
    </form>`);
  $("[data-modal-close]").addEventListener("click", closeModal);
  $("#commentForm").addEventListener("submit", async event => {
    event.preventDefault();
    const value = $("#commentText").value.trim();
    if (!value) return;
    if (!sharedDataAvailable) {
      state.comments[postId] = [...(state.comments[postId] || []), { authorName: state.profile.name, authorInitials: state.profile.name.split(/\s+/).map(part => part[0]).join("").slice(0,2).toUpperCase(), body: value }];
      save(); closeModal(); renderExplore(); showToast("Comment added.");
      return;
    }
    try {
      await request("/api/interactions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "comment", postId, body: value }) });
      closeModal(); renderExplore(); showToast("Comment added.");
    } catch (error) { showToast(error.message); }
  });
}

function openComposer() {
  openModal(`<div class="modal-head"><h2>Post to WoxRadar</h2><p>Add one specific activity, opportunity, exchange listing or small gig.</p></div>
    <form class="modal-form" id="postForm">
      <label class="field">Post type<select name="type"><option>Activity</option><option>Opportunity</option><option>Exchange</option><option>Gig</option></select></label>
      <label class="field">Title<input name="title" required maxlength="90" placeholder="What is happening?"></label>
      <label class="field">Details<textarea name="detail" required maxlength="360" placeholder="What should someone know before acting?"></textarea></label>
      <div class="form-grid" style="margin-top:0">
        <label class="field">Date, time or deadline<input name="time" required placeholder="Fri · 4:30 PM"></label>
        <label class="field">Venue or pickup area<input name="place" required placeholder="Innovation Lab"></label>
      </div>
      <label class="field">Tags<input name="tags" placeholder="AI, Design, Build"></label>
      <div class="modal-actions"><button class="btn btn-outline" type="button" data-modal-close>Cancel</button><button class="btn btn-dark" type="submit">${icon("send")} Publish post</button></div>
    </form>`);
  $("[data-modal-close]").addEventListener("click", closeModal);
  $("#postForm").addEventListener("submit", async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const post = {
      id: "p-" + Date.now(),
      type: data.get("type"),
      title: data.get("title").trim(),
      detail: data.get("detail").trim(),
      time: data.get("time").trim(),
      place: data.get("place").trim(),
      tags: data.get("tags").split(",").map(item => item.trim()).filter(Boolean).slice(0, 5),
      count: 1
    };
    if (!sharedDataAvailable) {
      state.customPosts.unshift(post);
      save(); closeModal(); renderExplore(); showToast("Post published.");
      return;
    }
    try {
      const data = await request("/api/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(post) });
      state.customPosts.unshift(data.post);
      save(); closeModal(); renderExplore(); showToast("Post published to WoxRadar.");
    } catch (error) { showToast(error.message); }
  });
}

function openCircleComposer() {
  openModal(`<div class="modal-head"><h2>Create a circle</h2><p>Choose whether students can join immediately or must be approved.</p></div>
    <form class="modal-form" id="circleForm">
      <label class="field">Circle name<input name="name" required maxlength="70" placeholder="Circle name"></label>
      <label class="field">Description<textarea name="description" required maxlength="280" placeholder="What brings this group together?"></textarea></label>
      <div class="form-grid" style="margin-top:0">
        <label class="field">Category<select name="category"><option>Technology</option><option>Creative</option><option>Research</option><option>Entrepreneurship</option><option>Sports</option><option>General</option></select></label>
        <label class="field">Visibility<select name="visibility"><option value="public">Public · instant join</option><option value="private">Private · approval required</option></select></label>
      </div>
      <div class="modal-actions"><button class="btn btn-outline" type="button" data-modal-close>Cancel</button><button class="btn btn-dark" type="submit">${icon("plus")} Create circle</button></div>
    </form>`);
  $("[data-modal-close]").addEventListener("click", closeModal);
  $("#circleForm").addEventListener("submit", async event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const circle = {
      id: "c-" + Date.now(), name: data.get("name").trim(), description: data.get("description").trim(),
      category: data.get("category"), visibility: data.get("visibility"), creator: "You", members: 1
    };
    if (!sharedDataAvailable) {
      state.customCircles.unshift(circle);
      state.joinedCircles.push(circle.id);
      save(); closeModal(); renderCircles(); showToast("Circle created.");
      return;
    }
    try {
      await request("/api/circles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(circle) });
      await loadCampusData(); save(); closeModal(); renderCircles(); showToast("Circle created.");
    } catch (error) { showToast(error.message); }
  });
}

$("#modalClose").addEventListener("click", closeModal);
$("#appModal").addEventListener("click", event => {
  if (event.target === $("#appModal")) closeModal();
});

$$("[data-go]").forEach(button => button.addEventListener("click", () => switchTab(button.dataset.go)));
$("#globalSearch").addEventListener("input", event => {
  state.query = event.target.value;
  state.tab = "explore";
  save();
  renderExplore();
});
$$("[data-quick]").forEach(button => button.addEventListener("click", () => {
  state.query = button.dataset.quick;
  state.tab = "explore";
  save();
  renderExplore();
}));

const offlineWorker = "serviceWorker" in navigator
  ? navigator.serviceWorker.register("/sw.js").catch(() => null)
  : Promise.resolve(null);
window.addEventListener("offline", showOffline);
window.addEventListener("online", boot);
boot();
