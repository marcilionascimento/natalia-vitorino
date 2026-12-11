/* ==========================================================================
   NATÁLIA VITORINO — TERAPEUTA CORPORAL
   Interatividade, Animações de Scroll e Agendamento (Google Agenda Ready)
   ========================================================================== */

/**
 * CONFIGURAÇÃO CENTRAL (edite aqui quando for conectar WhatsApp e Google Agenda)
 */
const SITE_CONFIG = {
  // WhatsApp oficial da Natália Vitorino: (11) 97706-6162
  whatsappNumber: '5511977066162',
  professionalName: 'Natália Vitorino — Terapeuta Corporal',
  email: 'nataliaterapeutacorporal@gmail.com',
  instagramHandle: '@natalia_terapeuta_corporal',
  googleCalendar: {
    // Opcional 1: Cole aqui o link da "Página de agendamento" do Google Agenda para exibir o calendário embutido
    appointmentEmbedUrl: '',
    // Opcional 2: Cole aqui um endpoint (Google Apps Script, Make, n8n ou API) para criar o evento automaticamente na agenda da Natália
    webhookUrl: '',
    location: 'Local de atendimento a combinar — Natália Vitorino',
    defaultDurationMinutes: 30,
  },
};

document.addEventListener('DOMContentLoaded', () => {
  initYear();
  initScrollEffects();
  initMobileNav();
  initScrollReveal();
  initTherapyShortcuts();
  initGalleryLightbox();
  initWhatsappModal();
  initBookingForm();
  initGoogleCalendarEmbed();
  initFaqAccordion();
});

/* ================= ANO NO RODAPÉ ================= */
function initYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

/* ================= MÁSCARA DE TELEFONE ================= */
function applyPhoneMask(inputEl) {
  if (!inputEl) return;
  inputEl.addEventListener('input', () => {
    const digits = inputEl.value.replace(/\D/g, '').slice(0, 11);
    if (digits.length > 6) {
      inputEl.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    } else if (digits.length > 2) {
      inputEl.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    } else if (digits.length > 0) {
      inputEl.value = `(${digits}`;
    }
  });
}

/* ================= LIGHTBOX DA GALERIA ================= */
function initGalleryLightbox() {
  const cards = Array.from(document.querySelectorAll('.gallery-card'));
  const lightbox = document.getElementById('galleryLightbox');
  const imgEl = document.getElementById('lightboxImg');
  const captionEl = document.getElementById('lightboxCaption');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');

  if (!cards.length || !lightbox || !imgEl) return;

  let currentIndex = 0;

  const renderPhoto = (index) => {
    currentIndex = (index + cards.length) % cards.length;
    const card = cards[currentIndex];
    const img = card.querySelector('img');
    const title = card.querySelector('figcaption strong')?.textContent || '';
    const subtitle = card.querySelector('figcaption span')?.textContent || '';

    imgEl.src = img?.getAttribute('src') || '';
    imgEl.alt = img?.getAttribute('alt') || title;
    if (captionEl) {
      captionEl.textContent = subtitle ? `${title} — ${subtitle}` : title;
    }
  };

  const openLightbox = (index) => {
    renderPhoto(index);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  };

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => renderPhoto(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderPhoto(currentIndex + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderPhoto(currentIndex - 1);
    if (e.key === 'ArrowRight') renderPhoto(currentIndex + 1);
  });
}

/* ================= MODAL FORMULÁRIO WHATSAPP ================= */
function initWhatsappModal() {
  const modal = document.getElementById('whatsappModal');
  const closeBtn = document.getElementById('closeWaModalBtn');
  const form = document.getElementById('whatsappForm');
  const phoneInput = document.getElementById('waPhone');
  const errorBox = document.getElementById('waFormError');
  const openBtns = document.querySelectorAll('.open-wa-modal-btn');

  if (!modal || !form) return;

  applyPhoneMask(phoneInput);

  const openModal = () => {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    if (errorBox) errorBox.hidden = true;
    const nameInput = document.getElementById('waName');
    if (nameInput) setTimeout(() => nameInput.focus(), 180);
  };

  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  };

  openBtns.forEach((btn) => btn.addEventListener('click', openModal));
  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('waName')?.value.trim() || '';
    const phone = phoneInput?.value.trim() || '';
    const email = document.getElementById('waEmail')?.value.trim() || '';
    const service = document.getElementById('waService')?.value.trim() || '';
    const description = document.getElementById('waDescription')?.value.trim() || '';

    if (!name || !phone || !email || !service || !description) {
      if (errorBox) {
        errorBox.textContent = 'Por favor, preencha nome, telefone, e-mail, serviço e uma breve descrição.';
        errorBox.hidden = false;
      }
      return;
    }

    if (errorBox) errorBox.hidden = true;

    const number = SITE_CONFIG.whatsappNumber.replace(/\D/g, '');
    const messageLines = [
      `Olá Natália! Vim pelo seu site e gostaria de atendimento:`,
      `• Nome: ${name}`,
      `• Telefone: ${phone}`,
      `• E-mail: ${email}`,
      `• Serviço: ${service}`,
      `• Descrição: ${description}`,
    ];

    const waUrl = `https://wa.me/${number}?text=${encodeURIComponent(messageLines.join('\n'))}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    form.reset();
    closeModal();
  });
}

/* ================= BARRA DE PROGRESSO & NAVBAR ================= */
function initScrollEffects() {
  const progressBar = document.getElementById('scrollProgress');
  const navbar = document.getElementById('navbar');

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) {
      progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 24);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ================= MENU MOBILE ================= */
function initMobileNav() {
  const burgerBtn = document.getElementById('burgerBtn');
  const nav = document.getElementById('navbarNav');
  if (!burgerBtn || !nav) return;

  const closeMenu = () => {
    nav.classList.remove('open');
    burgerBtn.setAttribute('aria-expanded', 'false');
  };

  burgerBtn.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* ================= ANIMAÇÕES DE REVELAÇÃO NO SCROLL ================= */
function initScrollReveal() {
  const elements = document.querySelectorAll('[data-reveal]');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.delay || 0);
        setTimeout(() => {
          entry.target.classList.add('is-visible');
        }, delay);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -36px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ================= ATALHO DOS CARDS DE TERAPIA -> FORMULÁRIO ================= */
function initTherapyShortcuts() {
  const therapySelect = document.getElementById('bookingTherapy');
  const bookingSection = document.getElementById('agendamento');

  document.querySelectorAll('.select-therapy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const therapy = btn.dataset.therapy;
      if (therapySelect && therapy) {
        therapySelect.value = therapy;
      }
      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (therapySelect) {
        setTimeout(() => therapySelect.focus(), 550);
      }
    });
  });
}

/* ================= EMBED OPCIONAL DO GOOGLE AGENDA ================= */
function initGoogleCalendarEmbed() {
  const slot = document.getElementById('googleCalendarEmbedSlot');
  const embedUrl = SITE_CONFIG.googleCalendar.appointmentEmbedUrl;
  if (!slot || !embedUrl) return;

  slot.hidden = false;
  slot.innerHTML = `<iframe src="${embedUrl}" style="border:0;width:100%;height:420px;" frameborder="0" title="Agenda Natália Vitorino"></iframe>`;
}

/* ================= FORMULÁRIO DE AGENDAMENTO + GOOGLE CALENDAR ================= */
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const dateInput = document.getElementById('bookingDate');
  const phoneInput = document.getElementById('bookingPhone');
  const timeInput = document.getElementById('bookingTime');
  const errorBox = document.getElementById('bookingError');
  const slotButtons = document.querySelectorAll('.time-slot');
  const modal = document.getElementById('bookingModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalSummary = document.getElementById('modalSummary');
  const addToGcalBtn = document.getElementById('addToGcalBtn');
  const confirmWaBtn = document.getElementById('confirmWaBtn');

  if (!form) return;

  // Define data mínima como hoje
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  // Máscara simples de telefone brasileiro
  applyPhoneMask(phoneInput);

  // Seleção de horários (chips interativos)
  slotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      slotButtons.forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      if (timeInput) timeInput.value = btn.dataset.time || '';
      if (errorBox) errorBox.hidden = true;
    });
  });

  // Fechar modal
  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  };

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Envio do formulário
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('bookingName')?.value.trim() || '';
    const phone = phoneInput?.value.trim() || '';
    const email = document.getElementById('bookingEmail')?.value.trim() || '';
    const therapy = document.getElementById('bookingTherapy')?.value.trim() || '';
    const date = dateInput?.value || '';
    const time = timeInput?.value || '';
    const notes = document.getElementById('bookingNotes')?.value.trim() || '';

    if (!name || !phone || !therapy || !date || !time) {
      if (errorBox) {
        errorBox.textContent = 'Por favor, preencha seu nome, WhatsApp, terapia, data e selecione um horário.';
        errorBox.hidden = false;
      }
      return;
    }

    if (errorBox) errorBox.hidden = true;

    const durationMatch = therapy.match(/(\d+)\s*min/i);
    const durationMinutes = durationMatch
      ? Number(durationMatch[1])
      : SITE_CONFIG.googleCalendar.defaultDurationMinutes;

    const payload = {
      name,
      phone,
      email,
      therapy,
      date,
      time,
      durationMinutes,
      notes,
      createdAt: new Date().toISOString(),
    };

    // Se houver webhook configurado para o Google Agenda, envia automaticamente
    if (SITE_CONFIG.googleCalendar.webhookUrl) {
      try {
        await fetch(SITE_CONFIG.googleCalendar.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch (err) {
        console.warn('Webhook Google Agenda indisponível no momento:', err);
      }
    }

    // Monta link oficial do Google Agenda (Adicionar evento com 1 clique)
    const gcalUrl = buildGoogleCalendarUrl(payload);
    const waUrl = buildWhatsappBookingUrl(payload);

    if (modalSummary) {
      const formattedDate = formatDatePtBr(date);
      modalSummary.innerHTML = `
        <div><span>Cliente</span><strong>${escapeHtml(name)}</strong></div>
        <div><span>Terapia</span><strong>${escapeHtml(therapy)}</strong></div>
        <div><span>Data</span><strong>${escapeHtml(formattedDate)}</strong></div>
        <div><span>Horário</span><strong>${escapeHtml(time)}</strong></div>
        ${notes ? `<div><span>Observação</span><strong>${escapeHtml(notes)}</strong></div>` : ''}
      `;
    }

    if (addToGcalBtn) addToGcalBtn.href = gcalUrl;
    if (confirmWaBtn) confirmWaBtn.href = waUrl;

    if (modal) {
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    }
  });
}

function buildGoogleCalendarUrl({ name, phone, email, therapy, date, time, durationMinutes, notes }) {
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);

  const start = new Date(year, month - 1, day, hour, minute);
  const end = new Date(start.getTime() + durationMinutes * 60000);

  const fmt = (d) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(
      d.getHours()
    ).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;

  const title = `Sessão: ${therapy} — ${SITE_CONFIG.professionalName}`;
  const detailsLines = [
    `Cliente: ${name}`,
    `WhatsApp: ${phone}`,
    email ? `E-mail: ${email}` : '',
    notes ? `Observações: ${notes}` : '',
    `Agendamento realizado pelo site de Natália Vitorino (${SITE_CONFIG.instagramHandle}).`,
  ].filter(Boolean);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: detailsLines.join('\n'),
    location: SITE_CONFIG.googleCalendar.location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function buildWhatsappBookingUrl({ name, therapy, date, time, notes }) {
  const number = SITE_CONFIG.whatsappNumber.replace(/\D/g, '');
  const formattedDate = formatDatePtBr(date);
  const lines = [
    `Olá Natália! Gostaria de confirmar meu agendamento:`,
    `• Nome: ${name}`,
    `• Terapia: ${therapy}`,
    `• Data: ${formattedDate}`,
    `• Horário: ${time}`,
    notes ? `• Observação: ${notes}` : '',
  ].filter(Boolean);

  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function formatDatePtBr(isoDate) {
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ================= FAQ ACCORDION ================= */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');
  items.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const wasActive = item.classList.contains('active');
      items.forEach((other) => {
        other.classList.remove('active');
        const otherBtn = other.querySelector('.faq-question');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!wasActive) {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}
