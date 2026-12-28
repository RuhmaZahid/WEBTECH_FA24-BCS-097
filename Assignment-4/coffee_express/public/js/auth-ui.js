function updateNavbarAuthUI() {
  const loginItem = document.getElementById("navLoginItem");
  const userItem = document.getElementById("navUserItem");
  const userNameEl = document.getElementById("navUserName");
  const user = window.BeanCoAuth?.getCurrentUser();
  const token = window.BeanCoAuth?.getToken();
  const isLoggedIn = Boolean(token && user);
  if (loginItem) loginItem.classList.toggle("d-none", isLoggedIn);
  if (userItem) userItem.classList.toggle("d-none", !isLoggedIn);
  if (userNameEl && isLoggedIn) userNameEl.textContent = user.name || user.email || "Account";
}

function showAuthPageError(message) {
  const errorEl = document.getElementById("authPageError") || document.getElementById("authModalError");
  if (!errorEl) return;
  errorEl.textContent = message || "";
  errorEl.classList.toggle("d-none", !message);
}

function validateAuthForm(form) {
  let valid = true;
  form.querySelectorAll("input[required]").forEach((input) => {
    const ok = input.checkValidity() && input.value.trim().length > 0;
    input.classList.toggle("is-invalid", !ok);
    if (!ok) valid = false;
  });
  const password = form.querySelector('input[type="password"]');
  if (password && form.id === "registerForm" && password.value.length < 6) {
    password.classList.add("is-invalid");
    valid = false;
  }
  return valid;
}

document.addEventListener("DOMContentLoaded", () => {
  updateNavbarAuthUI();

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      showAuthPageError("");
      if (!validateAuthForm(loginForm)) {
        showAuthPageError("Please enter a valid email address and password.");
        return;
      }
      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;
      const button = loginForm.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        const data = await window.BeanCoAuth.authFetch("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password })
        });
        window.BeanCoAuth.setAuthSession(data.token, data.user);
        window.location.href = "/";
      } catch (error) {
        showAuthPageError(error.message);
        button.disabled = false;
      }
    });
  }

  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      showAuthPageError("");
      if (!validateAuthForm(registerForm)) {
        showAuthPageError("Please complete all fields. Password must be at least 6 characters.");
        return;
      }
      const name = document.getElementById("registerName").value.trim();
      const email = document.getElementById("registerEmail").value.trim();
      const password = document.getElementById("registerPassword").value;
      const button = registerForm.querySelector('button[type="submit"]');
      button.disabled = true;
      try {
        const data = await window.BeanCoAuth.authFetch("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, password })
        });
        window.BeanCoAuth.setAuthSession(data.token, data.user);
        window.location.href = "/";
      } catch (error) {
        showAuthPageError(error.message);
        button.disabled = false;
      }
    });
  }

  const logoutBtn = document.getElementById("navLogoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      window.BeanCoAuth.clearAuthSession();
      updateNavbarAuthUI();
      window.location.href = "/";
    });
  }
});

window.addEventListener("storage", (event) => {
  if (event.key === "beanco_token" || event.key === "beanco_user") updateNavbarAuthUI();
});
window.BeanCoAuthUI = { updateNavbarAuthUI };
