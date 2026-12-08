document.addEventListener("DOMContentLoaded", () => {
    const nav = document.querySelector(".nav");
    const navLinks = document.querySelector(".nav-links");

    if (nav && navLinks) {
        const navActions = document.createElement("div");
        navActions.className = "nav-actions";

        const themeButton = document.createElement("button");
        themeButton.className = "icon-btn theme-toggle";
        themeButton.type = "button";
        themeButton.setAttribute("aria-label", "Switch theme");

        const accountButton = document.createElement("button");
        accountButton.className = "icon-btn account-toggle";
        accountButton.type = "button";
        accountButton.setAttribute("aria-label", "Open account");
        accountButton.textContent = "Account";

        const searchButton = document.createElement("button");
        searchButton.className = "icon-btn search-toggle";
        searchButton.type = "button";
        searchButton.setAttribute("aria-label", "Search Rudr Cafe");
        searchButton.textContent = "⌕";

        navActions.append(searchButton, themeButton, accountButton);
        nav.appendChild(navActions);

        const savedTheme = localStorage.getItem("rudr-theme");
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        setTheme(savedTheme || (prefersDark ? "dark" : "light"));

        themeButton.addEventListener("click", () => {
            setTheme(document.body.classList.contains("dark") ? "light" : "dark");
        });

        function setTheme(theme) {
            document.body.classList.toggle("dark", theme === "dark");
            localStorage.setItem("rudr-theme", theme);
            themeButton.textContent = theme === "dark" ? "☀" : "☾";
            themeButton.title = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
        }
    }

    const menuToggle = document.querySelector(".menu-toggle");
    menuToggle?.addEventListener("click", () => {
        const isOpen = navLinks?.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.querySelectorAll(".filter-btn").forEach((button) => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".filter-btn").forEach((item) => item.classList.remove("active"));
            button.classList.add("active");
            const category = button.dataset.category;
            document.querySelectorAll(".menu-card").forEach((card) => {
                card.classList.toggle("hidden", category !== "all" && card.dataset.category !== category);
            });
        });
    });

    const contactForm = document.querySelector("#contact-form");
    contactForm?.addEventListener("submit", (event) => {
        event.preventEvent?.();
        event.preventDefault();
        const message = document.querySelector("#form-message");
        if (message) message.textContent = "Thank you! Your message has been received.";
        contactForm.reset();
    });

    createAccountModal();
    createSearchModal();

    function createAccountModal() {
        const accountButton = document.querySelector(".account-toggle");
        if (!accountButton) return;

        const modal = document.createElement("div");
        modal.className = "auth-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", "Rudr Cafe account");
        modal.innerHTML = `
            <div class="modal-card">
                <button class="modal-close" type="button" aria-label="Close account">&times;</button>
                <div id="account-content"></div>
            </div>
        `;
        document.body.appendChild(modal);

        const content = modal.querySelector("#account-content");
        accountButton.addEventListener("click", () => {
            renderAccount();
            modal.classList.add("open");
        });

        modal.querySelector(".modal-close").addEventListener("click", () => modal.classList.remove("open"));
        modal.addEventListener("click", (event) => {
            if (event.target === modal) modal.classList.remove("open");
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") modal.classList.remove("open");
        });

        function getAccount() {
            try {
                return JSON.parse(localStorage.getItem("rudr-account") || "null");
            } catch {
                return null;
            }
        }

        function renderAccount() {
            const account = getAccount();
            if (account) {
                content.innerHTML = `
                    <span class="eyebrow">Your account</span>
                    <h2 style="font-family:Georgia,serif;margin:8px 0">Welcome, ${escapeHtml(account.name)}</h2>
                    <p style="color:var(--muted);margin-bottom:20px">${escapeHtml(account.email)}</p>
                    <button class="btn" type="button" id="logout-account">Log Out</button>
                `;
                content.querySelector("#logout-account").addEventListener("click", () => {
                    localStorage.removeItem("rudr-account");
                    accountButton.textContent = "Account";
                    renderAccount();
                });
                accountButton.textContent = "My Account";
                return;
            }

            content.innerHTML = `
                <span class="eyebrow">Rudr Cafe</span>
                <h2 style="font-family:Georgia,serif;margin:8px 0 4px">Account</h2>
                <div class="auth-tabs">
                    <button class="auth-tab active" type="button" data-auth-tab="login">Log In</button>
                    <button class="auth-tab" type="button" data-auth-tab="signup">Sign Up</button>
                </div>
                <form class="auth-panel active" data-auth-panel="login">
                    <div class="form-row"><label for="login-email">Email</label><input id="login-email" type="email" required></div>
                    <div class="form-row"><label for="login-password">Password</label><input id="login-password" type="password" minlength="6" required></div>
                    <button class="btn" type="submit">Log In</button>
                    <p class="auth-feedback"></p>
                </form>
                <form class="auth-panel" data-auth-panel="signup">
                    <div class="form-row"><label for="signup-name">Name</label><input id="signup-name" type="text" minlength="2" required></div>
                    <div class="form-row"><label for="signup-email">Email</label><input id="signup-email" type="email" required></div>
                    <div class="form-row"><label for="signup-password">Password</label><input id="signup-password" type="password" minlength="6" required></div>
                    <button class="btn" type="submit">Create Account</button>
                    <p class="auth-feedback"></p>
                </form>
            `;

            content.querySelectorAll(".auth-tab").forEach((tab) => {
                tab.addEventListener("click", () => {
                    content.querySelectorAll(".auth-tab").forEach((item) => item.classList.remove("active"));
                    content.querySelectorAll(".auth-panel").forEach((panel) => panel.classList.remove("active"));
                    tab.classList.add("active");
                    content.querySelector(`[data-auth-panel="${tab.dataset.authTab}"]`)?.classList.add("active");
                });
            });

            content.querySelector('[data-auth-panel="signup"]').addEventListener("submit", (event) => {
                event.preventDefault();
                const name = content.querySelector("#signup-name").value.trim();
                const email = content.querySelector("#signup-email").value.trim();
                const account = { name, email };
                localStorage.setItem("rudr-account", JSON.stringify(account));
                renderAccount();
            });

            content.querySelector('[data-auth-panel="login"]').addEventListener("submit", (event) => {
                event.preventDefault();
                const email = content.querySelector("#login-email").value.trim();
                const existing = getAccount();
                const account = existing?.email === email ? existing : { name: email.split("@")[0], email };
                localStorage.setItem("rudr-account", JSON.stringify(account));
                renderAccount();
            });

            accountButton.textContent = "Account";
        }

        function escapeHtml(value) {
            const element = document.createElement("span");
            element.textContent = value;
            return element.innerHTML;
        }

        if (getAccount()) accountButton.textContent = "My Account";
    }

    function createSearchModal() {
        const searchButton = document.querySelector(".search-toggle");
        if (!searchButton) return;

        const modal = document.createElement("div");
        modal.className = "search-modal";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", "Search Rudr Cafe");
        modal.innerHTML = `
            <div class="modal-card">
                <button class="modal-close" type="button" aria-label="Close search">&times;</button>
                <span class="eyebrow">Find something</span>
                <h2 style="font-family:Georgia,serif;margin:8px 0 14px">Search Rudr Cafe</h2>
                <input class="search-input" type="search" placeholder="Search menu or pages..." aria-label="Search">
                <div class="search-results" aria-live="polite"></div>
            </div>
        `;
        document.body.appendChild(modal);

        const input = modal.querySelector(".search-input");
        const results = modal.querySelector(".search-results");

        const pageResults = [
            { name: "Home", description: "Welcome to Rudr Cafe", url: "home.html" },
            { name: "Our Menu", description: "Coffee, burgers, pizza and snacks", url: "menu.html" },
            { name: "About Us", description: "Learn about Rudr Cafe", url: "about.html" },
            { name: "Contact", description: "Contact details and table booking", url: "contact.html" }
        ];

        const menuResults = [
            { name: "Cappuccino", description: "Coffee - ₹180", url: "menu.html" },
            { name: "Classic Cold Coffee", description: "Coffee - ₹220", url: "menu.html" },
            { name: "Classic Burger", description: "Burger - ₹220", url: "menu.html" },
            { name: "Cheese Burger", description: "Burger - ₹260", url: "menu.html" },
            { name: "Margherita Pizza", description: "Pizza - ₹300", url: "menu.html" },
            { name: "Club Sandwich", description: "Snacks - ₹200", url: "menu.html" },
            { name: "Cafe Latte", description: "Coffee - ₹190", url: "menu.html" },
            { name: "Veggie Pizza", description: "Pizza - ₹350", url: "menu.html" },
            { name: "Peri Peri Fries", description: "Snacks - ₹150", url: "menu.html" }
        ];

        function openSearch() {
            modal.classList.add("open");
            input.value = "";
            renderResults("");
            window.setTimeout(() => input.focus(), 0);
        }

        function closeSearch() {
            modal.classList.remove("open");
        }

        function renderResults(query) {
            const normalizedQuery = query.trim().toLowerCase();
            const matches = [...menuResults, ...pageResults].filter((item) =>
                !normalizedQuery ||
                item.name.toLowerCase().includes(normalizedQuery) ||
                item.description.toLowerCase().includes(normalizedQuery)
            ).slice(0, 12);

            if (!matches.length) {
                results.innerHTML = `<p style="color:var(--muted);padding:12px 0">No results found.</p>`;
                return;
            }

            results.innerHTML = matches.map((item) => `
                <a class="search-result" href="${item.url}">
                    <strong>${escapeSearchText(item.name)}</strong>
                    <span>${escapeSearchText(item.description)}</span>
                </a>
            `).join("");
        }

        function escapeSearchText(value) {
            const element = document.createElement("span");
            element.textContent = value;
            return element.innerHTML;
        }

        searchButton.addEventListener("click", openSearch);
        input.addEventListener("input", () => renderResults(input.value));
        modal.querySelector(".modal-close").addEventListener("click", closeSearch);
        modal.addEventListener("click", (event) => {
            if (event.target === modal) closeSearch();
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeSearch();
        });
    }
});
