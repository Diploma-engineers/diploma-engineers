/* Diploma Engineers shared header authentication module.
   Imported after header fragment is inserted into the page. */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, setPersistence, browserLocalPersistence, onAuthStateChanged,
         createUserWithEmailAndPassword, signInWithEmailAndPassword,
         GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getDatabase, ref, get, set, onValue, update } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

(() => {
  const cfg = {
    apiKey: "AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ",
    authDomain: "diploma-app-9a378.firebaseapp.com",
    databaseURL: "https://diploma-app-9a378-default-rtdb.firebaseio.com",
    projectId: "diploma-app-9a378",
    storageBucket: "diploma-app-9a378.firebasestorage.app",
    messagingSenderId: "160233059797",
    appId: "1:160233059797:web:be38130ed64f8bd0afb95c"
  };

  // Reuse the app's existing Firebase app when it is already initialized.
  // This makes the header share the same student login session as app.html.
  let app = getApps().find(x => x.options?.projectId === cfg.projectId) || null;
  if (!app) {
    const defaultApp = getApps().find(x => x.name === "[DEFAULT]");
    app = defaultApp ? initializeApp(cfg, "deSharedHeaderAuth") : initializeApp(cfg);
  }
  const auth = getAuth(app);
  const db = getDatabase(app);
  const storage = getStorage(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const $ = id => document.getElementById(id);
  const authOverlay = $("deHeaderAuthOverlay");
  const profileOverlay = $("deHeaderProfileOverlay");
  const accountBtn = $("deHeaderAccountBtn");
  const accountAvatar = $("deHeaderAccountAvatar");
  const accountLabel = $("deHeaderAccountLabel");
  const authForm = $("deHeaderAuthForm");
  const registerFields = $("deHeaderRegisterFields");
  const message = $("deHeaderAuthMessage");
  let isRegister = false;
  let profileUnsubscribe = null;
  let activeUser = null;

  if (!authOverlay || !profileOverlay || !accountBtn || !authForm) return;

  const showOverlay = el => { el.classList.add("de-header-show"); el.setAttribute("aria-hidden","false"); };
  const hideOverlay = el => { el.classList.remove("de-header-show"); el.setAttribute("aria-hidden","true"); };
  const setMessage = (text, success=false) => {
    message.textContent = text || "";
    message.classList.toggle("de-header-success", !!success);
  };
  const safeText = value => (value == null || value === "") ? "-" : String(value);
  const escapeText = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  function setAuthMode(register) {
    isRegister = !!register;
    registerFields.hidden = !isRegister;
    $("deHeaderAuthTitle").textContent = isRegister ? "Create Your Account" : "Welcome Back, Engineer!";
    $("deHeaderAuthSubtitle").textContent = isRegister ? "Join Diploma Engineers and get started" : "Login to continue to Diploma Engineers";
    $("deHeaderSubmit").textContent = isRegister ? "Create Account" : "Login";
    $("deHeaderSwitchPrompt").textContent = isRegister ? "Already have an account?" : "New User?";
    $("deHeaderSwitchBtn").textContent = isRegister ? "Login" : "Create Account";
    $("deHeaderPassword").autocomplete = isRegister ? "new-password" : "current-password";
    setMessage("");
  }

  function avatarMarkup(photo) {
    return photo
      ? `<img src="${escapeText(photo)}" alt="Profile photo">`
      : '<svg class="de-header-user-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c.7-4.2 3.4-6.3 8-6.3s7.3 2.1 8 6.3"></path></svg>';
  }

  function renderProfile(user, data={}) {
    const name = data.name || user.displayName || "Engineer";
    const photo = data.profilePic || user.photoURL || "";
    accountLabel.textContent = name.trim().split(/\s+/)[0] || "Profile";
    accountAvatar.innerHTML = avatarMarkup(photo);
    $("deHeaderProfileAvatar").innerHTML = avatarMarkup(photo);
    $("deHeaderProfileName").textContent = name;
    $("deHeaderProfileBranch").textContent = data.branch || "Diploma Member";
    $("deHeaderProfileCoins").textContent = Number(data.coins) || 0;
    $("deHeaderProfileEmail").textContent = data.email || user.email || "-";
    $("deHeaderProfileMobile").textContent = safeText(data.mobile);
    $("deHeaderProfileCollege").textContent = safeText(data.college);
    $("deHeaderProfileEnrollment").textContent = safeText(data.enrollment);
    $("deHeaderProfileSemester").textContent = safeText(data.semester);
    $("deHeaderProfileAddress").textContent = safeText(data.address);
    $("deHeaderEditName").value = data.name || user.displayName || "";
    $("deHeaderEditMobile").value = data.mobile || "";
    $("deHeaderEditBranch").value = data.branch || "Civil Engineering";
    $("deHeaderEditCollege").value = data.college || "";
    $("deHeaderEditEnrollment").value = data.enrollment || "";
    $("deHeaderEditSemester").value = data.semester || "";
    $("deHeaderEditAddress").value = data.address || "";
    accountBtn.hidden = false;
    accountBtn.style.display = "inline-flex";
  }

  function setEditMode(enabled) {
    $("deHeaderProfileDetails").hidden = enabled;
    $("deHeaderEditForm").hidden = !enabled;
    $("deHeaderEditProfileBtn").hidden = enabled;
    $("deHeaderCancelEditBtn").hidden = !enabled;
    $("deHeaderProfileMessage").textContent = "";
    $("deHeaderProfileMessage").classList.remove("de-header-success");
  }

  async function ensureProfile(user, extra={}) {
    const userRef = ref(db, "users/" + user.uid);
    const snap = await get(userRef);
    if (!snap.exists()) {
      const initial = {
        name: extra.name || user.displayName || "Engineer",
        email: user.email || "",
        branch: extra.branch || "Civil Engineering",
        mobile: extra.mobile || "N/A",
        coins: 0, college: "", enrollment: "", semester: "", address: "",
        profilePic: user.photoURL || ""
      };
      await set(userRef, initial);
      return initial;
    }
    return snap.val() || {};
  }

  function beginProfileListener(user) {
    if (profileUnsubscribe) { profileUnsubscribe(); profileUnsubscribe = null; }
    const userRef = ref(db, "users/" + user.uid);
    profileUnsubscribe = onValue(userRef, snap => {
      const data = snap.exists() ? snap.val() : {};
      renderProfile(user, data);
    }, err => {
      console.warn("[DE Header] Profile read failed:", err);
      renderProfile(user, {name:user.displayName, email:user.email});
    });
  }

  $("deHeaderSwitchBtn").addEventListener("click", () => setAuthMode(!isRegister));

  authForm.addEventListener("submit", async event => {
    event.preventDefault();
    const email = $("deHeaderEmail").value.trim();
    const password = $("deHeaderPassword").value;
    const submit = $("deHeaderSubmit");
    if (!email || !password) return setMessage("Please enter email and password.");
    if (isRegister) {
      const name = $("deHeaderName").value.trim();
      const mobile = $("deHeaderMobile").value.trim();
      const branch = $("deHeaderBranch").value;
      if (!name || !mobile) return setMessage("Please enter your name and mobile number.");
      if (password.length < 6) return setMessage("Password must be at least 6 characters.");
      submit.disabled = true; submit.textContent = "Creating account...";
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await set(ref(db, "users/" + cred.user.uid), {
          name, email: cred.user.email || email, branch, mobile, coins: 0,
          college: "", enrollment: "", address: "", semester: "", profilePic: ""
        });
      } catch (err) {
        const code = String(err?.code || "");
        setMessage(code.includes("email-already-in-use") ? "This email is already registered. Please log in." :
          code.includes("weak-password") ? "Please use a stronger password (at least 6 characters)." :
          code.includes("invalid-email") ? "Please enter a valid email address." :
          (err?.message || "Account creation failed. Please try again."));
      } finally { submit.disabled = false; submit.textContent = isRegister ? "Create Account" : "Login"; }
    } else {
      submit.disabled = true; submit.textContent = "Logging in...";
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (err) {
        const code = String(err?.code || "");
        setMessage(code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")
          ? "Incorrect email or password. Please try again."
          : (err?.message || "Login failed. Please try again."));
      } finally { submit.disabled = false; submit.textContent = "Login"; }
    }
  });

  $("deHeaderGoogleBtn").addEventListener("click", async () => {
    const btn = $("deHeaderGoogleBtn");
    btn.disabled = true;
    try {
      const result = await signInWithPopup(auth, provider);
      const profile = await ensureProfile(result.user, {});
      renderProfile(result.user, profile);
      hideOverlay(authOverlay);
    } catch (err) {
      setMessage(err?.message || "Google sign-in failed. Please try again.");
    } finally { btn.disabled = false; }
  });


  $("deHeaderEditProfileBtn").addEventListener("click", () => setEditMode(true));
  $("deHeaderCancelEditBtn").addEventListener("click", async () => {
    if (activeUser) {
      const snap = await get(ref(db, "users/" + activeUser.uid));
      renderProfile(activeUser, snap.val() || {});
    }
    setEditMode(false);
  });

  $("deHeaderEditForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (!activeUser) return;
    const saveBtn = $("deHeaderSaveProfile");
    const status = $("deHeaderProfileMessage");
    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";
    status.textContent = "";
    try {
      const updates = {
        name: $("deHeaderEditName").value.trim(),
        mobile: $("deHeaderEditMobile").value.trim(),
        branch: $("deHeaderEditBranch").value,
        college: $("deHeaderEditCollege").value.trim(),
        enrollment: $("deHeaderEditEnrollment").value.trim(),
        semester: $("deHeaderEditSemester").value.trim(),
        address: $("deHeaderEditAddress").value.trim(),
        email: activeUser.email || ""
      };
      if (!updates.name) throw new Error("Please enter your full name.");
      const photoFile = $("deHeaderPhotoInput").files?.[0];
      if (photoFile) {
        if (!photoFile.type.startsWith("image/")) throw new Error("Please select an image file.");
        if (photoFile.size > 5 * 1024 * 1024) throw new Error("Profile photo must be 5 MB or smaller.");
        const ext = (photoFile.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g,"") || "jpg";
        const photoRef = storageRef(storage, `users/${activeUser.uid}/profile/avatar.${ext}`);
        const uploaded = await uploadBytes(photoRef, photoFile, {contentType:photoFile.type});
        updates.profilePic = await getDownloadURL(uploaded.ref);
      }
      await update(ref(db, "users/" + activeUser.uid), updates);
      $("deHeaderPhotoInput").value = "";
      status.textContent = "Profile saved successfully.";
      status.classList.add("de-header-success");
      setEditMode(false);
    } catch (err) {
      status.textContent = err?.message || "Unable to save profile. Please try again.";
      status.classList.remove("de-header-success");
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Save Profile";
    }
  });

  $("deHeaderPhotoInput").addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      $("deHeaderProfileMessage").textContent = "Choose an image up to 5 MB.";
      event.target.value = "";
      return;
    }
    const preview = URL.createObjectURL(file);
    $("deHeaderProfileAvatar").innerHTML = `<img src="${preview}" alt="Profile photo preview">`;
    accountAvatar.innerHTML = `<img src="${preview}" alt="Profile photo preview">`;
  });

  accountBtn.addEventListener("click", () => { setEditMode(false); showOverlay(profileOverlay); });
  $("deHeaderProfileClose").addEventListener("click", () => hideOverlay(profileOverlay));
  profileOverlay.addEventListener("click", e => { if (e.target === profileOverlay) hideOverlay(profileOverlay); });
  $("deHeaderLogoutBtn").addEventListener("click", async () => {
    try { await signOut(auth); hideOverlay(profileOverlay); }
    catch (err) { alert(err?.message || "Unable to log out."); }
  });

  // Keep the session shared across every page that embeds this header.
  setPersistence(auth, browserLocalPersistence).catch(err => console.warn("[DE Header] Persistence:", err));
  onAuthStateChanged(auth, async user => {
    activeUser = user;
    if (user) {
      try {
        await ensureProfile(user, {});
        beginProfileListener(user);
        hideOverlay(authOverlay);
        document.documentElement.classList.add("de-header-user-signed-in");
      } catch (err) {
        console.error("[DE Header] Profile initialization failed:", err);
        renderProfile(user, {name:user.displayName, email:user.email});
        hideOverlay(authOverlay);
      }
    } else {
      if (profileUnsubscribe) { profileUnsubscribe(); profileUnsubscribe = null; }
      accountBtn.hidden = true;
      hideOverlay(profileOverlay);
      document.documentElement.classList.remove("de-header-user-signed-in");
      setAuthMode(false);
      showOverlay(authOverlay);
    }
  });

  setAuthMode(false);
})();
