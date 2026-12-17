/* FASHIONISTA STUDIO — Supabase admin authentication
   Only the verified, allowlisted admin identity may enter the admin area.
   No service-role key is used in this browser application. */
(() => {
  "use strict";
  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    const status = document.getElementById("auth-status") || document.getElementById("reset-status");
    if (status) status.textContent = "The secure sign-in service did not load. Refresh the page or try again shortly.";
    const loading = document.getElementById("admin-loading");
    if (loading) { loading.hidden = false; loading.textContent = "The secure sign-in service did not load. Refresh the page or try again shortly."; }
    return;
  }
  const SUPABASE_URL = "https://mpqmyhayxqgbnrasocoy.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_-6iOENJ7654EEYC_QOUi_Q_Dl5eL5MM";
  const ADMIN_EMAIL = "bintsaba76@gmail.com";
  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  window.fashionistaAuth = client;

  const cleanEmail = value => String(value || "").trim().toLowerCase();
  const isAdmin = user => !!user && cleanEmail(user.email) === ADMIN_EMAIL && !!user.email_confirmed_at;

  async function requireAdmin() {
    const { data, error } = await client.auth.getUser();
    if (error || !isAdmin(data && data.user)) {
      await client.auth.signOut();
      const next = encodeURIComponent(location.pathname + location.search);
      location.replace("admin.html?next=" + next);
      return null;
    }
    return data.user;
  }

  const loginForm = document.getElementById("admin-login-form");
  if (loginForm) {
    const status = document.getElementById("auth-status");
    const submit = loginForm.querySelector('button[type="submit"]');
    const showStatus = (message, kind) => {
      status.textContent = message;
      status.dataset.kind = kind || "info";
    };
    client.auth.getUser().then(({data}) => {
      if (isAdmin(data && data.user)) location.replace("admin-dashboard.html");
      else if (data && data.user) client.auth.signOut();
    });
    loginForm.addEventListener("submit", async event => {
      event.preventDefault();
      const email = cleanEmail(loginForm.elements.email.value);
      const password = loginForm.elements.password.value;
      if (email !== ADMIN_EMAIL) {
        showStatus("This account is not authorised for the administrator area.", "error");
        return;
      }
      submit.disabled = true;
      submit.textContent = "Signing in…";
      showStatus("Verifying your secure sign-in…", "info");
      const {data, error} = await client.auth.signInWithPassword({email, password});
      if (error || !isAdmin(data && data.user)) {
        await client.auth.signOut();
        showStatus(error ? "Sign-in failed. Check your email and password, then try again." : "This account is not authorised. Verify the administrator email first.", "error");
      } else {
        const params = new URLSearchParams(location.search);
        const requested = params.get("next") || "admin-dashboard.html";
        const safeNext = requested.startsWith("/") && !requested.startsWith("//") ? requested : "admin-dashboard.html";
        location.replace(safeNext);
      }
      submit.disabled = false;
      submit.textContent = "Sign in securely";
    });
    const reset = document.getElementById("forgot-password");
    reset.addEventListener("click", async () => {
      const email = cleanEmail(loginForm.elements.email.value);
      if (email !== ADMIN_EMAIL) {
        showStatus("Enter bintsaba76@gmail.com above, then request a reset.", "error");
        loginForm.elements.email.focus();
        return;
      }
      reset.disabled = true;
      const {error} = await client.auth.resetPasswordForEmail(ADMIN_EMAIL, {
        redirectTo: location.origin + location.pathname.replace(/admin\.html$/, "admin-reset.html")
      });
      showStatus(error ? "Could not send the reset email. Check Supabase email settings and try again." : "If email delivery is configured, a password-reset link will arrive in the administrator inbox.", error ? "error" : "success");
      reset.disabled = false;
    });
  }

  if (document.body.dataset.adminPage === "dashboard") {
    requireAdmin().then(user => {
      if (!user) return;
      document.getElementById("admin-email").textContent = user.email;
      document.getElementById("admin-loading").hidden = true;
      document.getElementById("admin-content").hidden = false;
      window.dispatchEvent(new Event("fashionista-admin-ready"));
    });
    client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        location.replace("admin.html");
        return;
      }
      if (session && !isAdmin(session.user)) {
        client.auth.signOut().finally(() => location.replace("admin.html"));
      }
    });
    document.getElementById("admin-logout").addEventListener("click", async () => {
      const button = document.getElementById("admin-logout");
      button.disabled = true;
      await client.auth.signOut();
      location.replace("admin.html");
    });
  }

  const resetForm = document.getElementById("admin-reset-form");
  if (resetForm) {
    const status = document.getElementById("reset-status");
    client.auth.getSession().then(({data}) => {
      if (!data.session) status.textContent = "Open this page using the password-reset link sent to the administrator email.";
    });
    resetForm.addEventListener("submit", async event => {
      event.preventDefault();
      const password = resetForm.elements.password.value;
      if (password.length < 12) {
        status.textContent = "Use at least 12 characters for your new password.";
        status.dataset.kind = "error";
        return;
      }
      const {error} = await client.auth.updateUser({password});
      status.textContent = error ? "Password could not be updated. Request a fresh reset link." : "Password updated. You can now sign in.";
      status.dataset.kind = error ? "error" : "success";
      if (!error) setTimeout(() => location.replace("admin.html"), 1200);
    });
  }
})();
