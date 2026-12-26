/* ==========================================================================
   SpeakSmart AI — Authentication UI JavaScript (login.html & register.html)
   Handles:
   1. Footer copyright year
   2. Show / hide password toggles
   3. Client-side form validation (no real backend or database yet)
   4. Honest UI preview feedback on valid submit
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
    setupAuthYear();
    setupPasswordToggles();
    setupAuthForm();
});

/* --------------------------------------------------------------------------
   1. Keep the Footer Copyright Year Up to Date
   -------------------------------------------------------------------------- */
function setupAuthYear() {
    const yearEl = document.getElementById("auth-year");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}

/* --------------------------------------------------------------------------
   2. Show / Hide Password Toggle Buttons
   -------------------------------------------------------------------------- */
function setupPasswordToggles() {
    const toggleButtons = document.querySelectorAll("[data-toggle-password]");

    toggleButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const targetId = button.getAttribute("data-toggle-password");
            const passwordInput = document.getElementById(targetId);

            if (!passwordInput) {
                return;
            }

            const isCurrentlyHidden = passwordInput.type === "password";
            passwordInput.type = isCurrentlyHidden ? "text" : "password";
            button.setAttribute("aria-pressed", String(isCurrentlyHidden));

            // Keep the screen reader label accurate
            const fieldLabel = targetId.includes("confirm") ? "confirm password" : "password";
            button.setAttribute(
                "aria-label",
                isCurrentlyHidden ? "Hide " + fieldLabel : "Show " + fieldLabel
            );
        });
    });
}

/* --------------------------------------------------------------------------
   3. Validation Helpers (Pure Functions — Easy to Read & Reuse)
   -------------------------------------------------------------------------- */
function isValidEmail(email) {
    // Basic check: local@domain.tld with no spaces
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return emailPattern.test(email);
}

function validateFullName(value) {
    const trimmed = value.trim();
    if (!trimmed) {
        return "Please enter your full name.";
    }
    if (trimmed.length < 2) {
        return "Full name must be at least 2 characters long.";
    }
    return "";
}

function validateEmail(value) {
    const trimmed = value.trim();
    if (!trimmed) {
        return "Please enter your email address.";
    }
    if (!isValidEmail(trimmed)) {
        return "Please enter a valid email address (for example, you@example.com).";
    }
    return "";
}

function validateLoginPassword(value) {
    if (!value) {
        return "Please enter your password.";
    }
    return "";
}

function validateRegisterPassword(value) {
    if (!value) {
        return "Please create a password.";
    }
    if (value.length < 8) {
        return "Password must be at least 8 characters long.";
    }
    if (!/[a-zA-Z]/.test(value) || !/\d/.test(value)) {
        return "Password must include at least one letter and one number.";
    }
    return "";
}

function validateConfirmPassword(value, passwordValue) {
    if (!value) {
        return "Please confirm your password.";
    }
    if (value !== passwordValue) {
        return "Passwords do not match.";
    }
    return "";
}

/* --------------------------------------------------------------------------
   4. Attach Validation & Honest Submit Handler to the Current Page's Form
   -------------------------------------------------------------------------- */
function setupAuthForm() {
    const form = document.querySelector("form[data-auth-mode]");
    const banner = document.getElementById("form-banner");

    if (!form) {
        return;
    }

    const mode = form.getAttribute("data-auth-mode");

    // Define which fields and validator functions belong to this form
    const fieldRules =
        mode === "register"
            ? [
                  {
                      input: document.getElementById("register-name"),
                      errorEl: document.getElementById("register-name-error"),
                      validate: function (input) {
                          return validateFullName(input.value);
                      }
                  },
                  {
                      input: document.getElementById("register-email"),
                      errorEl: document.getElementById("register-email-error"),
                      validate: function (input) {
                          return validateEmail(input.value);
                      }
                  },
                  {
                      input: document.getElementById("register-password"),
                      errorEl: document.getElementById("register-password-error"),
                      validate: function (input) {
                          return validateRegisterPassword(input.value);
                      }
                  },
                  {
                      input: document.getElementById("register-confirm-password"),
                      errorEl: document.getElementById("register-confirm-password-error"),
                      validate: function (input) {
                          const passwordInput = document.getElementById("register-password");
                          return validateConfirmPassword(input.value, passwordInput.value);
                      }
                  }
              ]
            : [
                  {
                      input: document.getElementById("login-email"),
                      errorEl: document.getElementById("login-email-error"),
                      validate: function (input) {
                          return validateEmail(input.value);
                      }
                  },
                  {
                      input: document.getElementById("login-password"),
                      errorEl: document.getElementById("login-password-error"),
                      validate: function (input) {
                          return validateLoginPassword(input.value);
                      }
                  }
              ];

    // Show or clear an error message for one field
    function applyFieldState(rule, message) {
        rule.errorEl.textContent = message;

        if (message) {
            rule.input.classList.add("is-invalid");
            rule.input.classList.remove("is-valid");
            rule.input.setAttribute("aria-invalid", "true");
        } else {
            rule.input.classList.remove("is-invalid");
            rule.input.classList.add("is-valid");
            rule.input.setAttribute("aria-invalid", "false");
        }
    }

    function hideBanner() {
        if (banner) {
            banner.hidden = true;
            banner.innerHTML = "";
        }
    }

    // Validate on blur and re-check on input once a field has been touched
    fieldRules.forEach(function (rule) {
        if (!rule.input || !rule.errorEl) {
            return;
        }

        let hasBeenTouched = false;

        rule.input.addEventListener("blur", function () {
            hasBeenTouched = true;
            applyFieldState(rule, rule.validate(rule.input));
        });

        rule.input.addEventListener("input", function () {
            hideBanner();

            if (hasBeenTouched) {
                applyFieldState(rule, rule.validate(rule.input));
            }

            // On registration, re-check confirm password when the main password changes
            if (mode === "register" && rule.input.id === "register-password") {
                const confirmRule = fieldRules[3];
                if (confirmRule && confirmRule.input.value.length > 0) {
                    applyFieldState(confirmRule, confirmRule.validate(confirmRule.input));
                }
            }
        });
    });

    // Handle form submission
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        hideBanner();

        let firstInvalidInput = null;

        fieldRules.forEach(function (rule) {
            const errorMessage = rule.validate(rule.input);
            applyFieldState(rule, errorMessage);

            if (errorMessage && !firstInvalidInput) {
                firstInvalidInput = rule.input;
            }
        });

        // Focus the first field that needs attention
        if (firstInvalidInput) {
            firstInvalidInput.focus();
            return;
        }

        // Honest UI preview notice — never fake a login or store passwords
        if (banner) {
            const heading = document.createElement("strong");
            const details = document.createTextNode(
                mode === "register"
                    ? "Real account creation and database storage are not connected yet. Backend authentication is planned for Phases 2 and 3 of the roadmap — nothing was saved."
                    : "Real user authentication is not connected yet. Backend login is planned for Phase 2 of the roadmap — no credentials were sent or stored."
            );

            heading.textContent =
                mode === "register"
                    ? "Registration form validation passed (UI preview only)."
                    : "Login form validation passed (UI preview only).";

            banner.appendChild(heading);
            banner.appendChild(details);
            banner.hidden = false;
        }
    });
}
