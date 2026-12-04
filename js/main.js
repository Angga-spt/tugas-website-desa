/* ==========================================================================
   Portal Digital Desa Lengkong Wetan - Pure Vanilla JavaScript
   Tanpa framework / library eksternal
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  await loadComponents();
  initMobileNav();
  initSuratModal();
  initQuickSearch();
  initAspirasiForm();
  initLaporKadesModal();
  initPotensiFilter();
  initGeoportalZones();
  initPartnershipForm();
  initLkdTabs();
});

/* --------------------------------------------------------------------------
   0. Pure JS Component Loader (Header, Footer, Modal Surat)
   -------------------------------------------------------------------------- */
async function loadComponent(targetId, filePath) {
  const container = document.getElementById(targetId);
  if (!container) return null;

  try {
    const res = await fetch(filePath);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    container.innerHTML = await res.text();
    return container;
  } catch (err) {
    console.warn(`Gagal memuat komponen ${filePath}:`, err);
    return null;
  }
}

async function loadComponents() {
  const [headerMount] = await Promise.all([
    loadComponent('app-header', 'components/header.html'),
    loadComponent('app-footer', 'components/footer.html'),
    loadComponent('app-modal-surat', 'components/modal-surat.html'),
  ]);

  if (headerMount) {
    const activePath = headerMount.getAttribute('data-active');
    if (activePath) {
      headerMount.querySelectorAll('.nav-link').forEach((link) => {
        if (link.getAttribute('data-path') === activePath) {
          link.setAttribute('aria-current', 'page');
          link.classList.add('is-active');
        }
      });

      const drawer = headerMount.querySelector('#mobile-nav-drawer');
      if (drawer) {
        drawer.querySelectorAll('a').forEach((link) => {
          if (link.getAttribute('data-path') === activePath) {
            link.classList.add('active');
          }
        });
      }
    }
  }
}

/* --------------------------------------------------------------------------
   1. Toast Notification Helper
   -------------------------------------------------------------------------- */
function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast-notification';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.innerHTML = `
    <span class="material-symbols-outlined text-[20px]">check_circle</span>
    <span>${message}</span>
  `;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 4500);
}

/* --------------------------------------------------------------------------
   2. Mobile Navigation Drawer
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!toggleBtn || !drawer) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    const icon = toggleBtn.querySelector('.material-symbols-outlined');
    if (icon) {
      icon.textContent = isOpen ? 'close' : 'menu';
    }
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      const icon = toggleBtn.querySelector('.material-symbols-outlined');
      if (icon) icon.textContent = 'menu';
    });
  });
}

/* --------------------------------------------------------------------------
   3. Layanan Surat Mandiri Modal
   -------------------------------------------------------------------------- */
function initSuratModal() {
  const modal = document.getElementById('modal-surat-mandiri');
  if (!modal) return;

  const jenisSelect = modal.querySelector('#surat-jenis');
  const closeBtns = modal.querySelectorAll('[data-close-surat]');
  const form = modal.querySelector('#form-surat-mandiri');

  document.querySelectorAll('[data-open-surat]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const preset = trigger.getAttribute('data-open-surat');
      if (preset && jenisSelect && preset !== 'umum') {
        jenisSelect.value = preset;
      }
      modal.classList.remove('hidden');
    });
  });

  closeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modal.classList.add('hidden');
    });
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.add('hidden');
    }
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ticket = 'SRT-2026-' + Math.floor(100 + Math.random() * 900);
      const jenis = jenisSelect ? jenisSelect.value : 'Surat Pengantar';
      modal.classList.add('hidden');
      form.reset();
      showToast(`Permohonan <strong>${jenis}</strong> Desa Lengkong Wetan berhasil dikirim! Kode antrean: <strong>#${ticket}</strong>.`);
    });
  }
}

/* --------------------------------------------------------------------------
   4. Quick Search Layanan (Beranda)
   -------------------------------------------------------------------------- */
function initQuickSearch() {
  const searchBox = document.getElementById('layanan-cepat');
  if (!searchBox) return;

  const input = searchBox.querySelector('input[type="text"]');
  const btn = searchBox.querySelector('button');
  if (!input || !btn) return;

  const handleSearch = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      showToast('Masukkan kata kunci layanan, misalnya: SKU, Domisili, atau Bansos.');
      input.focus();
      return;
    }
    if (q.includes('sku') || q.includes('usaha')) {
      const modal = document.getElementById('modal-surat-mandiri');
      const sel = document.getElementById('surat-jenis');
      if (modal && sel) {
        sel.value = 'Surat Keterangan Usaha (SKU)';
        modal.classList.remove('hidden');
      }
    } else if (q.includes('domisili')) {
      const modal = document.getElementById('modal-surat-mandiri');
      const sel = document.getElementById('surat-jenis');
      if (modal && sel) {
        sel.value = 'Surat Keterangan Domisili';
        modal.classList.remove('hidden');
      }
    } else if (q.includes('nikah') || q.includes('n1')) {
      const modal = document.getElementById('modal-surat-mandiri');
      const sel = document.getElementById('surat-jenis');
      if (modal && sel) {
        sel.value = 'Surat Pengantar Nikah (N1)';
        modal.classList.remove('hidden');
      }
    } else if (q.includes('bansos') || q.includes('blt') || q.includes('dtks')) {
      window.location.href = 'transparansi-dana.html';
    } else {
      showToast(`Menampilkan hasil untuk "<strong>${input.value}</strong>". Silakan pilih layanan surat atau hubungi Balai Desa Lengkong Wetan.`);
    }
  };

  btn.addEventListener('click', handleSearch);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  });
}

/* --------------------------------------------------------------------------
   5. Form Aspirasi Warga (Beranda)
   -------------------------------------------------------------------------- */
function initAspirasiForm() {
  const form = document.getElementById('formAspirasi');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    showAspirasiSuccess();
  });
}

function showAspirasiSuccess() {
  const alertBox = document.getElementById('aspirasiSuccessAlert');
  const form = document.getElementById('formAspirasi');
  if (alertBox) {
    alertBox.classList.remove('hidden');
    setTimeout(() => {
      alertBox.classList.add('hidden');
      if (form) form.reset();
    }, 5000);
  }
}

/* --------------------------------------------------------------------------
   6. Modal Lapor Kades (Program & Inovasi)
   -------------------------------------------------------------------------- */
function initLaporKadesModal() {
  const modal = document.getElementById('modal-lapor-quick');
  if (!modal) return;

  const form = modal.querySelector('form');
  if (form) {
    form.removeAttribute('onsubmit');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = 'LKW-' + Math.floor(1000 + Math.random() * 9000);
      modal.classList.add('hidden');
      form.reset();
      showToast(`Laporan pengaduan Anda berhasil dikirim dengan ID Tiket <strong>#${id}</strong>.`);
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.add('hidden');
    }
  });
}

/* --------------------------------------------------------------------------
   7. Filter Potensi Desa (Keunggulan & Potensi)
   -------------------------------------------------------------------------- */
function initPotensiFilter() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const cardItems = document.querySelectorAll('.card-item');
  if (!filterButtons.length || !cardItems.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.classList.remove('bg-primary', 'text-on-primary', 'shadow-sm');
        b.classList.add('text-on-surface-variant');
      });
      btn.classList.add('bg-primary', 'text-on-primary', 'shadow-sm');
      btn.classList.remove('text-on-surface-variant');

      const filter = btn.getAttribute('data-filter');

      cardItems.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.classList.remove('hidden');
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          setTimeout(() => {
            card.classList.add('hidden');
          }, 200);
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   8. Geoportal Hotspots Interaction (Keunggulan & Potensi)
   -------------------------------------------------------------------------- */
function initGeoportalZones() {
  const hotspots = document.querySelectorAll('[data-zone-target]');
  if (!hotspots.length) return;

  hotspots.forEach((spot) => {
    spot.addEventListener('click', () => {
      const targetId = spot.getAttribute('data-zone-target');
      const targetCard = document.getElementById(targetId);
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetCard.classList.add('ring-2', 'ring-secondary');
        setTimeout(() => {
          targetCard.classList.remove('ring-2', 'ring-secondary');
        }, 1800);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   9. Form Kemitraan BUMDes (Keunggulan & Potensi)
   -------------------------------------------------------------------------- */
function initPartnershipForm() {
  const form = document.getElementById('form-kemitraan');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.reset();
    showToast('Pengajuan kemitraan Lapak & UMKM Desa Lengkong Wetan berhasil dikirim. Tim kami akan segera menghubungi Anda.');
  });
}

/* --------------------------------------------------------------------------
   10. Filter Tab LKD (Profil & Struktur)
   -------------------------------------------------------------------------- */
function initLkdTabs() {
  const buttons = document.querySelectorAll('.lkd-tab-btn');
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-tab');
      if (category) switchLkdTab(category);
    });
  });
}

function switchLkdTab(category) {
  const buttons = document.querySelectorAll('.lkd-tab-btn');
  buttons.forEach((btn) => {
    if (btn.getAttribute('data-tab') === category) {
      btn.classList.remove('text-on-surface-variant', 'bg-transparent');
      btn.classList.add('text-on-primary', 'bg-primary');
    } else {
      btn.classList.remove('text-on-primary', 'bg-primary');
      btn.classList.add('text-on-surface-variant');
    }
  });

  const items = document.querySelectorAll('.lkd-item');
  items.forEach((item) => {
    const itemCat = item.getAttribute('data-category');
    if (category === 'all' || itemCat === category || itemCat === 'all') {
      item.style.display = 'flex';
    } else {
      item.style.display = 'none';
    }
  });
}
