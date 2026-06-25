// Селекторы элементов интерфейса
const betaModal = document.getElementById("betaModal");
const closeBetaModalBtn = document.getElementById("closeBetaModalBtn");
const betaForm = document.getElementById("betaForm");
const betaModalDesc = document.getElementById("betaModalDesc");
const betaSubmitBtn = document.getElementById("betaSubmitBtn");
const toast = document.getElementById("toast");

// Селекторы для окон отзывов
const reviewModal = document.getElementById("reviewModal");
const openReviewModalBtn = document.getElementById("openReviewModalBtn");
const closeReviewModalBtn = document.getElementById("closeReviewModalBtn");
const reviewForm = document.getElementById("reviewForm");
const slider = document.getElementById("testimonialsSlider");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

// Селекторы для рабочего чата
const sendMessageForm = document.getElementById("sendMessageForm");
const messageInput = document.getElementById("messageInput");
const chatMessages = document.getElementById("chatMessages");
const chatRows = document.querySelectorAll(".app-chat-row");

// Функция проверки статуса авторизации в Бете
function isUserInBeta() {
  return localStorage.getItem("isBetaUser") === "true";
}

// Показ всплывающих тостов
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// ==========================================================================
// МОДАЛЬНОЕ ОКНО РЕГИСТРАЦИИ В БЕТУ
// ==========================================================================
function openBetaModal() {
  if (!betaModal) return;
  betaModal.classList.add("show");
  betaModal.setAttribute("aria-hidden", "false");
  
  const emailInput = document.getElementById("email");

  if (isUserInBeta()) {
    // Если пользователь уже вводил почту, меняем вид окна
    betaModalDesc.textContent = "Вы уже находитесь на бета версии Telegraph!";
    if (emailInput) emailInput.style.display = "none";
    if (betaSubmitBtn) {
      betaSubmitBtn.textContent = "Перейти в мессенджер";
      betaSubmitBtn.type = "button";
    }
  } else {
    // Стандартный вид для новых пользователей
    betaModalDesc.textContent = "Оставьте email — мы сообщим, когда бета станет доступна.";
    if (emailInput) emailInput.style.display = "block";
    if (betaSubmitBtn) {
      betaSubmitBtn.textContent = "Join Beta";
      betaSubmitBtn.type = "submit";
    }
    if (emailInput) emailInput.focus();
  }
}

function hideBetaModal() {
  if (betaModal) betaModal.classList.remove("show");
}

if (betaModal) {
  document.querySelectorAll(".open-modal").forEach(b => b.addEventListener("click", openBetaModal));
  if (closeBetaModalBtn) closeBetaModalBtn.addEventListener("click", hideBetaModal);
  
  betaModal.addEventListener("click", (e) => { if (e.target === betaModal) hideBetaModal(); });

  // Клик на кнопку перенаправления для уже авторизованных
  betaForm.addEventListener("click", (event) => {
    if (isUserInBeta() && event.target === betaSubmitBtn) {
      hideBetaModal();
      window.location.href = "features.html";
    }
  });

  // Отправка формы для новых пользователей
  betaForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!isUserInBeta()) {
      const email = document.getElementById("email").value.trim();
      localStorage.setItem("isBetaUser", "true");
      localStorage.setItem("betaUserEmail", email);
      window.location.href = "features.html"; // Сразу перенаправляем в мессенджер
    }
  });
}

// Кнопки платформ
document.querySelectorAll(".platform-btn").forEach((button) => {
  button.addEventListener("click", () => {
    showToast(`Beta-версия для ${button.dataset.platform} будет доступна скоро.`);
  });
});

// ==========================================================================
// ЛОГИКА АНКЕТЫ ОТЗЫВА И ГОРИЗОНТАЛЬНОГО СЛАЙДЕРА
// ==========================================================================
if (openReviewModalBtn && reviewModal) {
  openReviewModalBtn.addEventListener("click", () => {
    reviewModal.classList.add("show");
    document.getElementById("reviewFirstName").focus();
  });

  const hideReviewModal = () => reviewModal.classList.remove("show");
  closeReviewModalBtn.addEventListener("click", hideReviewModal);
  reviewModal.addEventListener("click", (e) => { if (e.target === reviewModal) hideReviewModal(); });
}

// Листание карусели кнопками (справа-налево и слева-направо)
if (slider && prevBtn && nextBtn) {
  const getScrollAmount = () => {
    const card = slider.querySelector(".testimonial-card");
    return card ? card.clientWidth + 24 : 300;
  };
  nextBtn.addEventListener("click", () => { slider.scrollLeft += getScrollAmount(); });
  prevBtn.addEventListener("click", () => { slider.scrollLeft -= getScrollAmount(); });
}

// Сабмит анкеты и добавление отзыва на лету
if (reviewForm && slider) {
  reviewForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const firstName = document.getElementById("reviewFirstName").value.trim();
    const lastName = document.getElementById("reviewLastName").value.trim();
    const text = document.getElementById("reviewText").value.trim();

    const avatars = ["🧑‍💻", "🦊", "🐱", "🦁", "🤖", "🦄", "😎"];
    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];

    // Формируем новую карточку
    const newCard = document.createElement("article");
    newCard.classList.add("testimonial-card");
    newCard.innerHTML = `
      <div class="testimonial-user">
        <span class="testimonial-avatar">${randomAvatar}</span>
        <div>
          <h4>${firstName} ${lastName}</h4>
          <small>Telegraph User</small>
        </div>
      </div>
      <p class="testimonial-text">"${text}"</p>
    `;

    // Постим в самое начало слайдера (влево)
    slider.insertBefore(newCard, slider.firstChild);
    
    reviewForm.reset();
    reviewModal.classList.remove("show");
    slider.scrollLeft = 0; // Скроллим к нашему отзыву
    showToast("Ваш отзыв успешно опубликован!");
  });
}

// Глобальное закрытие окон по Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    hideBetaModal();
    if (reviewModal) reviewModal.classList.remove("show");
  }
});

// ==========================================================================
// ИНТЕРАКТИВНЫЙ МЕССЕНДЖЕР (СТРАНИЦА FEATURES.HTML)
// ==========================================================================
if (sendMessageForm) {
  sendMessageForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    if (!text) return;

    const msgDiv = document.createElement("div");
    msgDiv.classList.add("message", "outgoing");
    msgDiv.textContent = text;
    
    chatMessages.appendChild(msgDiv);
    messageInput.value = "";
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Имитация ответа от собеседника через 1.2 секунды
    setTimeout(() => {
      const replyDiv = document.createElement("div");
      replyDiv.classList.add("message", "incoming");
      replyDiv.textContent = `[Beta Bot]: Спасибо за сообщение! Тестирование функций связи проходит успешно.`;
      chatMessages.appendChild(replyDiv);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1200);
  });

  // Переключение между активными чатами
  chatRows.forEach(row => {
    row.addEventListener("click", () => {
      chatRows.forEach(r => r.classList.remove("active"));
      row.classList.add("active");

      document.getElementById("activeChatName").textContent = row.dataset.name;
      document.getElementById("activeChatAvatar").textContent = row.dataset.avatar;

      // Сброс и генерация истории под выбранного пользователя
      chatMessages.innerHTML = `
        <div class="message incoming">Привет! Это начало защищенного диалога с ${row.dataset.name}.</div>
        <div class="message outgoing">Отлично, всё работает стабильно!</div>
      `;
    });
  });
}