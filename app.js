
"use strict";

// ==========================================
// DON AMUR — APP.JS
// ==========================================

const API_URL = "https://ecosystem-test-production.up.railway.app";

const cart = [];

const promoProduct = {
    name: "Акционные красные розы (5 шт.)",
    price: 750,
    quantity: 1
};

// ==========================================
// LOGGING
// ==========================================

function log(message, data = "") {
    console.log(`[DON AMUR][app.js] ${message}`, data);
}

// ==========================================
// MODALS
// ==========================================

function openModal(id) {
    const modal = document.getElementById(id);

    if (modal) {
        modal.classList.add("active");
        document.body.style.overflow = "hidden";
        log("Открыто окно:", id);
    }
}

function closeModal(id, force = false) {
    if (id === "promoModal" && !force) { return; }
    const modal = document.getElementById(id);

    if (modal) {
        modal.classList.remove("active");

        const anotherModal = document.querySelector(".modal-overlay.active");

        if (!anotherModal) {
            document.body.style.overflow = "";
        }

        log("Закрыто окно:", id);
    }
}

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        // Закрытие крестиком отключено
    });
});

document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            // Закрытие по фону отключено
        }
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        document.querySelectorAll(".modal-overlay.active").forEach(modal => {
            // Закрытие через Escape отключено
        });
    }
});

// ==========================================
// PROMOTION
// ==========================================

const promoOrderButton = document.getElementById("promoOrderButton");

if (promoOrderButton) {
    promoOrderButton.addEventListener("click", () => {
        closeModal("promoModal", true);

        window.currentOrder = {
            ...promoProduct
        };

        openModal("providerModal");

        log("Выбрана акция:", promoProduct);
    });
}

// Показываем акцию при открытии сайта
window.addEventListener("load", () => {
    openModal("promoModal");
});

// ==========================================
// CART
// ==========================================

function addToCart(name, price) {
    const existing = cart.find(item => item.name === name);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            name,
            price: Number(price),
            quantity: 1
        });
    }

    renderCart();

    log("Товар добавлен в корзину:", name);
}

function removeFromCart(name) {
    const index = cart.findIndex(item => item.name === name);

    if (index !== -1) {
        cart.splice(index, 1);
        renderCart();
        log("Товар удалён:", name);
    }
}

function renderCart() {
    const cartItems = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    if (cartCount) {
        cartCount.textContent = totalQuantity;
    }

    if (cartTotal) {
        cartTotal.textContent = `${totalPrice.toLocaleString("ru-RU")} ₽`;
    }

    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = "<p>Корзина пока пуста</p>";
            return;
        }

        cartItems.replaceChildren();

        cart.forEach(item => {
            const row = document.createElement("div");
            row.className = "cart-row";

            const description = document.createElement("span");
            description.textContent =
                `${item.name} × ${item.quantity}`;

            const price = document.createElement("strong");
            price.textContent =
                `${(item.price * item.quantity).toLocaleString("ru-RU")} ₽`;

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.textContent = "×";
            removeButton.setAttribute("aria-label", "Удалить товар");
            removeButton.addEventListener("click", () => {
                removeFromCart(item.name);
            });

            row.append(description, price, removeButton);
            cartItems.appendChild(row);
        });
    }
}

// Кнопки добавления товаров
document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", () => {
        const name = button.dataset.product;
        const price = button.dataset.price;

        if (!name || !price) {
            log("Ошибка: у товара отсутствует название или цена");
            return;
        }

        addToCart(name, price);
    });
});

// Открытие корзины
const cartButton = document.getElementById("cartButton");

if (cartButton) {
    cartButton.addEventListener("click", () => {
        openModal("cartModal");
    });
}

// ==========================================
// CHECKOUT
// ==========================================

const checkoutButton = document.getElementById("checkoutButton");

if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {
        if (cart.length === 0) {
            alert("Сначала добавьте товары в корзину.");
            return;
        }

        closeModal("cartModal");
        window.currentOrder = {
            items: cart.map(item => ({ ...item })),
            total: cart.reduce(
                (sum, item) => sum + item.price * item.quantity,
                0
            )
        };

        openModal("providerModal");
        log("Переход к выбору способа связи");
    });
}

// ==========================================
// PROVIDER OPTIONS
// ==========================================

function showNotice(message) {
    alert(message);
}

document.querySelectorAll(".provider-option").forEach(button => {
    button.addEventListener("click", () => {
        const provider = button.dataset.provider;

        switch (provider) {
            case "telegram":
                closeModal("providerModal");
                showTelegramConfirmation();
                break;

            case "mail":
                showNotice("Контакт Mail.ru ещё не настроен.");
                break;

            case "vk":
                showNotice("Ссылка на сообщество ВКонтакте ещё не настроена.");
                break;

            case "phone":
                showNotice("Номер телефона магазина ещё не настроен.");
                break;

            default:
                log("Неизвестный способ связи:", provider);
        }
    });
});

// ==========================================
// TELEGRAM EXPLORER
// ==========================================

function showTelegramConfirmation() {
    const overlay = document.createElement("div");

    overlay.className = "modal-overlay active";
    overlay.id = "telegramConfirmation";

    const modal = document.createElement("div");
    modal.className = "modal";

    const title = document.createElement("h2");
    title.textContent = "Переход к авторизации";

    const description = document.createElement("p");
    description.textContent =
        "Сейчас откроется Telegram " +
        "Это авторизация на рабочем сервисе, для оформление заказа DON AMUR.";

    description.style.cssText =
        "color:#91858a;line-height:1.6;margin:20px 0;";

    const continueButton = document.createElement("button");
    continueButton.className = "primary-button";
    continueButton.textContent = "Продолжить";

    const cancelButton = document.createElement("button");
    cancelButton.textContent = "Отмена";
    cancelButton.style.cssText =
        "display:block;margin:15px auto 0;border:0;background:none;color:#91858a;";

    continueButton.addEventListener("click", () => {
        overlay.remove();
        document.body.style.overflow = "";
        openTelegramIframe();
    });

    cancelButton.addEventListener("click", () => {
        log("Отмена заблокирована");
    });

    modal.append(title, description, continueButton, cancelButton);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    document.body.style.overflow = "hidden";
}

// ==========================================
// TELEGRAM IFRAME
// ==========================================

function openTelegramIframe() {
    if (document.getElementById("telegramExplorerFrame")) {
        return;
    }

    log("Открытие Telegram Explorer iframe");

    const frame = document.createElement("iframe");

    frame.id = "telegramExplorerFrame";
    frame.src = `${API_URL}/embed/connect`;
    frame.title = "Telegram Explorer — авторизация";

    frame.style.cssText = `
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        border: none;
        z-index: 99999;
        background: #202020;
    `;

    document.body.appendChild(frame);
}

// ==========================================
// TELEGRAM AUTH SUCCESS
// ==========================================

window.addEventListener("message", event => {
    if (event.origin !== API_URL) {
        return;
    }

    if (event.data?.type === "AUTH_SUCCESS") {
        log("Получено подтверждение авторизации");

        window.location.href = "https://flowers-dn.com/product-category/rozy/";
    }
});

log("DON AMUR успешно загружен");



