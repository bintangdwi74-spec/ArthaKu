(() => {
  const STORE_KEY = 'ruang-finance-v1';
  const now = new Date();
  const iso = (d) => {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  };
  const atDay = (day, offset = 0) => {
    const d = new Date(now.getFullYear(), now.getMonth() + offset, day);
    return iso(d);
  };

  const seed = {
    wallets: [
      { id: 'w-cash', name: 'Tunai', type: 'Tunai', balance: 1250000, icon: '◉', color: '#eff5df' },
      { id: 'w-bank', name: 'Mobile Banking', type: 'Rekening bank', balance: 12450000, icon: '▤', color: '#e8f0fb' },
      { id: 'w-ewallet', name: 'DANA', type: 'E-wallet', balance: 875000, icon: '◈', color: '#f5eafa' }
    ],
    transactions: [
      { id: 't1', type: 'expense', date: atDay(8), amount: 85000, category: 'Makanan', walletId: 'w-ewallet', note: 'Makan siang bersama tim' },
      { id: 't2', type: 'income', date: atDay(7), amount: 12500000, category: 'Gaji', walletId: 'w-bank', note: 'Gaji bulanan' },
      { id: 't3', type: 'expense', date: atDay(6), amount: 350000, category: 'Belanja', walletId: 'w-bank', note: 'Belanja kebutuhan rumah' },
      { id: 't4', type: 'expense', date: atDay(5), amount: 45000, category: 'Transportasi', walletId: 'w-ewallet', note: 'Ojek online' },
      { id: 't5', type: 'expense', date: atDay(4), amount: 275000, category: 'Tagihan', walletId: 'w-bank', note: 'Internet rumah' },
      { id: 't6', type: 'expense', date: atDay(3), amount: 62000, category: 'Makanan', walletId: 'w-cash', note: 'Kopi & sarapan' },
      { id: 't7', type: 'income', date: atDay(2), amount: 450000, category: 'Freelance', walletId: 'w-bank', note: 'Proyek desain' },
      { id: 't8', type: 'expense', date: atDay(1), amount: 180000, category: 'Hiburan', walletId: 'w-ewallet', note: 'Nonton akhir pekan' },
      { id: 't9', type: 'expense', date: atDay(26, -1), amount: 125000, category: 'Makanan', walletId: 'w-cash', note: 'Makan malam' }
    ],
    budgets: [
      { id: 'b1', category: 'Makanan', limit: 1800000, icon: '🍜', color: '#f3b77f' },
      { id: 'b2', category: 'Transportasi', limit: 700000, icon: '🚗', color: '#8ab8dc' },
      { id: 'b3', category: 'Belanja', limit: 1200000, icon: '🛍️', color: '#c6a9dc' },
      { id: 'b4', category: 'Hiburan', limit: 500000, icon: '🎬', color: '#e4a5a0' },
      { id: 'b5', category: 'Tagihan', limit: 900000, icon: '📄', color: '#8dc7ad' }
    ],
    goals: [
      { id: 'g1', name: 'Liburan ke Jepang', target: 25000000, saved: 8750000, due: atDay(1, 8), icon: '✈️' },
      { id: 'g2', name: 'Dana darurat', target: 30000000, saved: 18000000, due: atDay(1, 12), icon: '🛟' },
      { id: 'g3', name: 'Laptop baru', target: 18000000, saved: 6500000, due: atDay(1, 5), icon: '💻' }
    ],
    bills: [
      { id: 'bill1', name: 'Internet rumah', amount: 275000, due: atDay(12), paid: false, category: 'Internet' },
      { id: 'bill2', name: 'Listrik', amount: 380000, due: atDay(15), paid: false, category: 'Utilitas' },
      { id: 'bill3', name: 'Spotify Premium', amount: 54990, due: atDay(5), paid: true, category: 'Langganan' },
      { id: 'bill4', name: 'Asuransi kesehatan', amount: 450000, due: atDay(20), paid: true, category: 'Kesehatan' }
    ]
  };

  let state;
  try {
    const saved = localStorage.getItem(STORE_KEY);
    state = saved ? { ...seed, ...JSON.parse(saved) } : seed;
  } catch (error) {
    console.error('Gagal memuat data Ruang:', error);
    state = seed;
  }

  const save = () => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Gagal menyimpan data Ruang:', error);
      toast('Data gagal disimpan di browser.');
    }
  };

  let walletNamesMigrated = false;
  state.wallets.forEach((w) => {
    if (w.id === 'w-bank' && w.name === 'BCA') {
      w.name = 'Mobile Banking';
      walletNamesMigrated = true;
    }
    if (w.id === 'w-ewallet' && w.name === 'GoPay') {
      w.name = 'DANA';
      walletNamesMigrated = true;
    }
  });
  if (walletNamesMigrated) save();

  const money = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n || 0);
  const compact = (n) => {
    if (n >= 1000000) return `Rp ${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace('.', ',')} jt`;
    if (n >= 1000) return `Rp ${Math.round(n / 1000)} rb`;
    return money(n);
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wallet = (id) => state.wallets.find((w) => w.id === id);
  const monthKey = (d) => String(d || '').slice(0, 7);
  const thisMonth = iso(now).slice(0, 7);
  const monthTransactions = () => state.transactions.filter((t) => monthKey(t.date) === thisMonth);
  const expensesFor = (category) => monthTransactions().filter((t) => t.type === 'expense' && t.category === category).reduce((a, t) => a + t.amount, 0);
  const totalBalance = () => state.wallets.reduce((a, w) => a + w.balance, 0);
  const totalForType = (type) => monthTransactions().filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);
  const dateLabel = (d) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${d}T12:00:00`));
  const monthLabel = (d) => new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(d);

  const categories = ['Makanan', 'Transportasi', 'Belanja', 'Tagihan', 'Hiburan', 'Kesehatan', 'Pendidikan', 'Gaji', 'Freelance', 'Lainnya'];
  const palette = ['#177b55', '#8bc7a2', '#f1be69', '#81a9d8', '#c0a1d5', '#e68a7b', '#8bc8ce', '#b5bb72'];
  const iconFor = (c) => ({ Makanan: '🍜', Transportasi: '🚗', Belanja: '🛍️', Tagihan: '📄', Hiburan: '🎬', Kesehatan: '💊', Pendidikan: '📚', Gaji: '💼', Freelance: '✦', Lainnya: '◌' }[c] || '◌');

  document.getElementById('header-date').textContent = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(now);

  function toast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function setPage(name) {
    document.querySelectorAll('.page-section').forEach((el) => el.classList.toggle('active', el.id === `page-${name}`));
    document.querySelectorAll('.nav-item').forEach((el) => el.classList.toggle('active', el.dataset.page === name));
    const active = document.querySelector(`.nav-item[data-page="${name}"]`);
    document.getElementById('breadcrumb').textContent = active ? active.querySelector('span').textContent : 'Ringkasan';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function txTable(rows, showActions = false) {
    if (!rows.length) return '<div class="empty"><b>Belum ada transaksi</b>Catatan transaksi akan muncul di sini.</div>';
    return `<table><thead><tr><th>TRANSAKSI</th><th>TANGGAL</th><th>KATEGORI</th><th>DOMPET</th><th style="text-align:right">NOMINAL</th>${showActions ? '<th></th>' : ''}</tr></thead><tbody>${rows.map((t) => {
      const w = wallet(t.walletId);
      return `<tr><td><div class="desc-cell"><span class="tx-icon" style="background:${t.type === 'income' ? '#e9f4ed' : '#fff0ed'}">${iconFor(t.category)}</span><div><b>${esc(t.note || t.category)}</b><small>${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</small></div></div></td><td>${dateLabel(t.date)}</td><td><span class="badge">${esc(t.category)}</span></td><td>${esc(w?.name || 'Dompet dihapus')}</td><td class="amount ${t.type}">${t.type === 'income' ? '+' : '−'} ${money(t.amount)}</td>${showActions ? `<td><div class="row-actions"><button class="tiny-btn" data-edit-tx="${t.id}">Edit</button><button class="tiny-btn" data-delete-tx="${t.id}">Hapus</button></div></td>` : ''}</tr>`;
    }).join('')}</tbody></table>`;
  }

  function renderOverview() {
    document.getElementById('total-balance').textContent = money(totalBalance());
    const inc = totalForType('income'), out = totalForType('expense'), net = inc - out;
    document.getElementById('month-income').textContent = money(inc);
    document.getElementById('month-expense').textContent = money(out);
    document.getElementById('month-net').textContent = (net < 0 ? '− ' : '') + money(Math.abs(net));
    document.getElementById('net-caption').textContent = net >= 0 ? 'Surplus bulan ini' : 'Defisit bulan ini';
    document.getElementById('net-caption').className = net >= 0 ? 'trend' : 'trend down';

    const recent = state.transactions.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    document.getElementById('recent-table').innerHTML = txTable(recent);

    const wallets = state.wallets;
    document.getElementById('wallet-preview').innerHTML = wallets.slice(0, 3).map((w) => `<div class="wallet-row"><span class="wallet-symbol" style="background:${w.color}">${w.icon}</span><div class="wallet-name">${esc(w.name)}<small>${esc(w.type)}</small></div><div class="wallet-balance">${money(w.balance)}</div></div>`).join('');
    document.getElementById('wallet-preview-total').textContent = money(totalBalance());

    const expenses = monthTransactions().filter((t) => t.type === 'expense');
    const grouped = {};
    expenses.forEach((t) => {
      grouped[t.category] = (grouped[t.category] || 0) + t.amount;
    });
    const entries = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
    let start = 0;
    const segments = entries.map(([cat, val], i) => {
      const end = start + (out ? val / out * 100 : 0);
      const s = `${palette[i % palette.length]} ${start}% ${end}%`;
      start = end;
      return s;
    }).join(', ');
    document.getElementById('donut').style.background = out ? `conic-gradient(${segments})` : '#edf2ee';
    document.getElementById('donut-total').textContent = compact(out);
    document.getElementById('category-list').innerHTML = entries.length
      ? entries.slice(0, 4).map(([cat, val], i) => `<div class="category-row"><i class="cat-color" style="background:${palette[i % palette.length]}"></i><span>${esc(cat)}</span><b>${Math.round(val / out * 100)}%</b></div>`).join('')
      : '<div class="empty" style="padding:10px">Belum ada pengeluaran bulan ini</div>';

    renderCashChart();
  }

  function renderCashChart() {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        date: d,
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d)
      });
    }
    const values = months.map((m) => {
      const tx = state.transactions.filter((t) => monthKey(t.date) === m.key);
      return {
        ...m,
        inc: tx.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0),
        out: tx.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0)
      };
    });
    const max = Math.max(1, ...values.flatMap((v) => [v.inc, v.out]));
    document.getElementById('cash-chart').innerHTML = values.map((v) => `<div class="bar-group" title="${esc(v.label)} · masuk ${money(v.inc)} · keluar ${money(v.out)}"><span class="bar current" style="height:${Math.max(v.inc ? 4 : 0, v.inc / max * 90)}%"></span><span class="bar" style="height:${Math.max(v.out ? 4 : 0, v.out / max * 90)}%"></span></div>`).join('');
    document.getElementById('month-labels').innerHTML = values.map((v) => `<span>${v.label}</span>`).join('');
  }

  function renderTransactions() {
    const sorted = state.transactions.slice().sort((a, b) => b.date.localeCompare(a.date));
    const years = sorted.map((t) => Number(monthKey(t.date).slice(0, 4)));
    const firstYear = Math.min(now.getFullYear(), ...years);
    const lastYear = Math.max(now.getFullYear(), ...years);
    const months = [];
    for (let year = lastYear; year >= firstYear; year--) {
      for (let month = 12; month >= 1; month--) {
        months.push(`${year}-${String(month).padStart(2, '0')}`);
      }
    }

    const monthSelect = document.getElementById('filter-month');
    const old = monthSelect.value;
    monthSelect.innerHTML = '<option value="all">Semua bulan</option>' + months.map((m) => `<option value="${m}">${monthLabel(new Date(`${m}-02T12:00:00`))}</option>`).join('');
    if (months.includes(old)) monthSelect.value = old;

    const walletSelect = document.getElementById('filter-wallet');
    const oldW = walletSelect.value;
    walletSelect.innerHTML = '<option value="all">Semua dompet</option>' + state.wallets.map((w) => `<option value="${w.id}">${esc(w.name)}</option>`).join('');
    if (state.wallets.some((w) => w.id === oldW)) walletSelect.value = oldW;

    const catSelect = document.getElementById('filter-category');
    const oldC = catSelect.value;
    const cats = [...new Set(sorted.map((t) => t.category))];
    catSelect.innerHTML = '<option value="all">Semua kategori</option>' + cats.map((c) => `<option>${esc(c)}</option>`).join('');
    if (cats.includes(oldC)) catSelect.value = oldC;

    const search = document.getElementById('tx-search').value.toLowerCase();
    const list = sorted.filter((t) =>
      (monthSelect.value === 'all' || monthKey(t.date) === monthSelect.value) &&
      (walletSelect.value === 'all' || t.walletId === walletSelect.value) &&
      (catSelect.value === 'all' || t.category === catSelect.value) &&
      (!search || `${t.note} ${t.category} ${wallet(t.walletId)?.name || ''}`.toLowerCase().includes(search))
    );

    document.getElementById('transactions-table').innerHTML = txTable(list, true);
    document.getElementById('transaction-summary').innerHTML = `<div class="metric"><div class="metric-top">Total transaksi</div><strong>${list.length}</strong><span class="trend">Catatan tersimpan</span></div><div class="metric"><div class="metric-top">Total pemasukan</div><strong>${money(list.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0))}</strong><span class="trend">Periode terpilih</span></div><div class="metric"><div class="metric-top">Total pengeluaran</div><strong>${money(list.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0))}</strong><span class="trend down">Periode terpilih</span></div>`;
  }

  function renderWallets() {
    const total = totalBalance();
    document.getElementById('wallet-summary').innerHTML = `<div class="info-card"><small>Total saldo</small><strong>${money(total)}</strong></div><div class="info-card"><small>Jumlah dompet</small><strong>${state.wallets.length} dompet</strong></div><div class="info-card"><small>Transaksi bulan ini</small><strong>${monthTransactions().length} catatan</strong></div>`;
    document.getElementById('wallet-list').innerHTML = state.wallets.length
      ? state.wallets.map((w) => `<div class="budget-row"><span class="wallet-symbol" style="background:${w.color};width:42px;height:42px">${w.icon}</span><div class="row-main"><h3>${esc(w.name)}</h3><p>${esc(w.type)} · ${state.transactions.filter((t) => t.walletId === w.id).length} transaksi tercatat</p></div><span class="row-amount">${money(w.balance)}</span><div class="row-actions"><button class="tiny-btn" data-edit-wallet="${w.id}">Edit nama</button><button class="tiny-btn" data-edit-balance="${w.id}">Edit</button><button class="tiny-btn" data-delete-wallet="${w.id}">Hapus</button></div></div>`).join('')
      : '<div class="empty"><b>Belum ada dompet</b>Tambahkan dompet pertamamu untuk mulai mencatat.</div>';
  }

  function renderBudgets() {
    const limits = state.budgets.reduce((a, b) => a + b.limit, 0);
    const spent = state.budgets.reduce((a, b) => a + expensesFor(b.category), 0);
    document.getElementById('budget-summary').innerHTML = `<div class="info-card"><small>Total anggaran</small><strong>${money(limits)}</strong></div><div class="info-card"><small>Sudah digunakan</small><strong>${money(spent)}</strong></div><div class="info-card"><small>Sisa anggaran</small><strong>${money(limits - spent)}</strong></div>`;
    document.getElementById('budget-list').innerHTML = state.budgets.length
      ? state.budgets.map((b) => {
          const used = expensesFor(b.category);
          const pct = Math.min(100, Math.round(used / b.limit * 100));
          return `<div class="budget-row"><span class="wallet-symbol" style="background:${b.color || '#eef4ef'}">${b.icon || iconFor(b.category)}</span><div class="row-main"><h3>${esc(b.category)}</h3><div class="progress"><span style="width:${pct}%;background:${pct >= 100 ? '#dc786a' : b.color || '#24845e'}"></span></div><div class="progress-caption"><span>${money(used)} terpakai</span><span>${pct}%</span></div></div><span class="row-amount">${money(b.limit)}<small style="display:block;text-align:right;color:#9aa49e;font-weight:400;margin-top:4px">batas</small></span><div class="row-actions"><button class="tiny-btn" data-delete-budget="${b.id}">Hapus</button></div></div>`;
        }).join('')
      : '<div class="empty"><b>Belum ada anggaran</b>Buat batas kategori agar pengeluaran tetap terkontrol.</div>';
  }

  function renderGoals() {
    const target = state.goals.reduce((a, g) => a + g.target, 0);
    const saved = state.goals.reduce((a, g) => a + g.saved, 0);
    document.getElementById('goal-summary').innerHTML = `<div class="info-card"><small>Total target</small><strong>${money(target)}</strong></div><div class="info-card"><small>Terkumpul</small><strong>${money(saved)}</strong></div><div class="info-card"><small>Target aktif</small><strong>${state.goals.length} tujuan</strong></div>`;
    document.getElementById('goal-list').innerHTML = state.goals.length
      ? state.goals.map((g) => {
          const pct = Math.min(100, Math.round(g.saved / g.target * 100));
          return `<div class="goal-row"><span class="wallet-symbol" style="background:#f4f1e8;width:43px;height:43px">${g.icon || '✦'}</span><div class="row-main"><h3>${esc(g.name)}</h3><div class="progress"><span style="width:${pct}%"></span></div><div class="progress-caption"><span>${money(g.saved)} terkumpul dari ${money(g.target)}</span><span>${pct}%</span></div></div><div class="row-amount">Target ${dateLabel(g.due)}</div><div class="row-actions"><button class="tiny-btn" data-add-savings="${g.id}">+ Nabung</button><button class="tiny-btn" data-delete-goal="${g.id}">Hapus</button></div></div>`;
        }).join('')
      : '<div class="empty"><b>Belum ada target tabungan</b>Tentukan tujuan yang ingin kamu capai.</div>';
  }

  function renderBills() {
    const unpaid = state.bills.filter((b) => !b.paid);
    const dueTotal = unpaid.reduce((a, b) => a + b.amount, 0);
    document.getElementById('bill-count').textContent = unpaid.length;
    document.getElementById('bill-summary').innerHTML = `<div class="info-card"><small>Belum dibayar</small><strong>${unpaid.length} tagihan</strong></div><div class="info-card"><small>Total perlu dibayar</small><strong>${money(dueTotal)}</strong></div><div class="info-card"><small>Sudah lunas</small><strong>${state.bills.filter((b) => b.paid).length} tagihan</strong></div>`;
    const sorted = state.bills.slice().sort((a, b) => a.due.localeCompare(b.due));
    document.getElementById('bill-list').innerHTML = sorted.length
      ? sorted.map((b) => {
          const overdue = !b.paid && b.due < iso(now);
          return `<div class="bill-row"><span class="wallet-symbol" style="background:#f1f3ee">${b.category === 'Internet' ? '◉' : b.category === 'Utilitas' ? '⚡' : '▤'}</span><div class="row-main"><h3>${esc(b.name)}</h3><p>${esc(b.category)} · ${money(b.amount)}</p></div><div class="bill-due">Jatuh tempo<br><b>${dateLabel(b.due)}</b></div><span class="status ${b.paid ? '' : 'unpaid'} ${overdue ? 'overdue' : ''}">${b.paid ? 'Lunas' : overdue ? 'Terlambat' : 'Belum dibayar'}</span>${!b.paid ? `<button class="tiny-btn" data-pay-bill="${b.id}">Tandai lunas</button>` : ''}<button class="tiny-btn" data-delete-bill="${b.id}">Hapus</button></div>`;
        }).join('')
      : '<div class="empty"><b>Tidak ada tagihan rutin</b>Tambahkan tagihan agar jadwal pembayaran selalu terpantau.</div>';
  }

  function render() {
    renderOverview();
    const page = document.querySelector('.page-section.active')?.id.replace('page-', '');
    if (page === 'transactions') renderTransactions();
    if (page === 'wallets') renderWallets();
    if (page === 'budgets') renderBudgets();
    if (page === 'goals') renderGoals();
    if (page === 'bills') renderBills();
  }

  const backdrop = document.getElementById('modal-backdrop');
  const form = document.getElementById('modal-form');

  function openModal(title, subtitle, html, onSubmit) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-subtitle').textContent = subtitle;
    form.innerHTML = html;
    form.onsubmit = (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      onSubmit(data);
    };
    backdrop.classList.add('open');
    setTimeout(() => form.querySelector('input,select')?.focus(), 50);
  }

  function closeModal() {
    backdrop.classList.remove('open');
    form.onsubmit = null;
  }

  function transactionModal(existing) {
    const tx = existing || { type: 'expense', date: iso(now), amount: '', category: 'Makanan', walletId: state.wallets[0]?.id, note: '' };
    const walletOptions = state.wallets.map((w) => `<option value="${w.id}" ${tx.walletId === w.id ? 'selected' : ''}>${esc(w.name)}</option>`).join('');
    openModal(
      existing ? 'Edit transaksi' : 'Tambah transaksi',
      'Catat pemasukan atau pengeluaran dengan mudah.',
      `<div class="field full"><label>Jenis transaksi</label><div class="type-toggle"><button type="button" class="${tx.type === 'expense' ? 'selected' : ''}" data-type="expense">− Pengeluaran</button><button type="button" class="${tx.type === 'income' ? 'selected' : ''}" data-type="income">＋ Pemasukan</button></div><input type="hidden" name="type" value="${tx.type}"></div><div class="form-grid" style="margin-top:13px"><div class="field"><label for="amount">Nominal (Rp)</label><input id="amount" name="amount" type="number" min="1" step="1" placeholder="0" value="${tx.amount}" required></div><div class="field"><label for="date">Tanggal</label><input id="date" name="date" type="date" value="${tx.date}" required></div><div class="field"><label for="category">Kategori</label><select name="category" id="category">${categories.map((c) => `<option ${tx.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="field"><label for="walletId">Dompet</label><select name="walletId" id="walletId" required>${walletOptions}</select></div><div class="field full"><label for="note">Catatan singkat</label><input id="note" name="note" maxlength="80" placeholder="Contoh: Belanja mingguan" value="${esc(tx.note)}"></div></div><div class="modal-actions"><button type="button" class="btn btn-light" data-cancel>Batalkan</button><button class="btn btn-primary">${existing ? 'Simpan perubahan' : 'Simpan transaksi'}</button></div>`,
      (d) => {
        const amount = Number(d.amount);
        const w = wallet(d.walletId);
        if (!w || !Number.isFinite(amount) || amount <= 0) {
          toast('Periksa nominal dan dompet.');
          return;
        }
        if (existing) {
          const oldWallet = wallet(existing.walletId);
          if (oldWallet) oldWallet.balance += existing.type === 'income' ? -existing.amount : existing.amount;
          existing.type = d.type;
          existing.date = d.date;
          existing.amount = amount;
          existing.category = d.category;
          existing.walletId = d.walletId;
          existing.note = d.note;
          if (w) w.balance += d.type === 'income' ? amount : -amount;
        } else {
          state.transactions.push({ id: `t${Date.now()}`, type: d.type, date: d.date, amount, category: d.category, walletId: d.walletId, note: d.note });
          w.balance += d.type === 'income' ? amount : -amount;
        }
        save();
        closeModal();
        render();
        toast(existing ? 'Transaksi berhasil diperbarui.' : 'Transaksi berhasil disimpan.');
      }
    );
    form.querySelectorAll('[data-type]').forEach((btn) => btn.addEventListener('click', () => {
      form.querySelector('[name="type"]').value = btn.dataset.type;
      form.querySelectorAll('[data-type]').forEach((b) => b.classList.toggle('selected', b === btn));
    }));
  }

  function walletModal(existing) {
    const w = existing || { name: '', type: 'Tunai', balance: '' };
    openModal(
      existing ? 'Ubah nama dompet' : 'Tambah dompet',
      'Pisahkan saldo berdasarkan tempat penyimpanannya.',
      `<div class="form-grid"><div class="field full"><label>Nama dompet</label><input name="name" maxlength="30" placeholder="Contoh: BCA, Tunai, GoPay" value="${esc(w.name)}" required></div><div class="field"><label>Jenis dompet</label><select name="type"><option ${w.type === 'Tunai' ? 'selected' : ''}>Tunai</option><option ${w.type === 'Rekening bank' ? 'selected' : ''}>Rekening bank</option><option ${w.type === 'E-wallet' ? 'selected' : ''}>E-wallet</option><option ${w.type === 'Lainnya' ? 'selected' : ''}>Lainnya</option></select></div>${existing ? '' : '<div class="field"><label>Saldo awal (Rp)</label><input name="balance" type="number" min="0" value="0" required></div>'}</div><div class="modal-actions"><button type="button" class="btn btn-light" data-cancel>Batalkan</button><button class="btn btn-primary">${existing ? 'Simpan' : 'Tambah dompet'}</button></div>`,
      (d) => {
        if (existing) {
          w.name = d.name;
          w.type = d.type;
        } else {
          state.wallets.push({
            id: `w${Date.now()}`,
            name: d.name,
            type: d.type,
            balance: Number(d.balance),
            icon: d.type === 'Tunai' ? '◉' : d.type === 'E-wallet' ? '◈' : '▤',
            color: ['#eff5df', '#e8f0fb', '#f5eafa'][state.wallets.length % 3]
          });
        }
        save();
        closeModal();
        render();
        toast('Dompet berhasil disimpan.');
      }
    );
  }

  function walletBalanceModal(w) {
    openModal(
      'Edit saldo dompet',
      `Sesuaikan saldo untuk ${w.name}.`,
      `<div class="field"><label for="wallet-balance">Saldo saat ini (Rp)</label><input id="wallet-balance" name="balance" type="number" min="0" step="1" value="${w.balance}" required></div><div class="modal-actions"><button type="button" class="btn btn-light" data-cancel>Batalkan</button><button class="btn btn-primary">Simpan saldo</button></div>`,
      (d) => {
        const nextBalance = Number(d.balance);
        if (!Number.isFinite(nextBalance) || nextBalance < 0) {
          toast('Masukkan nominal saldo yang valid.');
          return;
        }
        w.balance = nextBalance;
        save();
        closeModal();
        render();
        toast('Saldo dompet berhasil diperbarui.');
      }
    );
  }

  function transferModal() {
    if (state.wallets.length < 2) {
      toast('Tambahkan minimal dua dompet untuk transfer.');
      return;
    }
    const opts = state.wallets.map((w) => `<option value="${w.id}">${esc(w.name)} · ${money(w.balance)}</option>`).join('');
    openModal(
      'Transfer antar dompet',
      'Transfer tidak dihitung sebagai pemasukan atau pengeluaran.',
      `<div class="form-grid"><div class="field"><label>Dari dompet</label><select name="from">${opts}</select></div><div class="field"><label>Ke dompet</label><select name="to">${opts}</select></div><div class="field full"><label>Nominal (Rp)</label><input name="amount" type="number" min="1" placeholder="0" required></div><div class="field full"><label>Catatan (opsional)</label><input name="note" maxlength="60" placeholder="Contoh: Isi saldo e-wallet"></div></div><div class="modal-actions"><button type="button" class="btn btn-light" data-cancel>Batalkan</button><button class="btn btn-primary">Transfer</button></div>`,
      (d) => {
        const from = wallet(d.from);
        const to = wallet(d.to);
        const amount = Number(d.amount);
        if (!from || !to || from.id === to.id || amount <= 0 || amount > from.balance) {
          toast('Pilih dompet berbeda dan nominal yang sesuai saldo.');
          return;
        }
        from.balance -= amount;
        to.balance += amount;
        save();
        closeModal();
        render();
        toast('Transfer berhasil. Saldo dompet diperbarui.');
      }
    );
  }

  function budgetModal() {
    openModal(
      'Buat anggaran',
      'Tentukan batas bulanan untuk satu kategori pengeluaran.',
      `<div class="form-grid"><div class="field"><label>Kategori</label><select name="category">${categories.filter((c) => !['Gaji', 'Freelance'].includes(c)).map((c) => `<option>${c}</option>`).join('')}</select></div><div class="field"><label>Batas anggaran (Rp)</label><input name="limit" type="number" min="1" placeholder="0" required></div></div><div class="modal-actions"><button type="button" class="btn btn-light" data-cancel>Batalkan</button><button class="btn btn-primary">Simpan anggaran</button></div>`,
      (d) => {
        const existing = state.budgets.find((b) => b.category === d.category);
        if (existing) existing.limit = Number(d.limit);
        else state.budgets.push({ id: `b${Date.now()}`, category: d.category, limit: Number(d.limit), icon: iconFor(d.category), color: palette[state.budgets.length % palette.length] });
        save();
        closeModal();
        render();
        toast('Anggaran berhasil disimpan.');
      }
    );
  }

  function goalModal() {
    openModal(
      'Tambah target tabungan',
      'Buat tujuan yang ingin kamu capai.',
      `<div class="form-grid"><div class="field full"><label>Nama tujuan</label><input name="name" maxlength="50" placeholder="Contoh: Liburan ke Bali" required></div><div class="field"><label>Target tabungan (Rp)</label><input name="target" type="number" min="1" placeholder="0" required></div><div class="field"><label>Tabungan saat ini (Rp)</label><input name="saved" type="number" min="0" value="0" required></div><div class="field full"><label>Target tercapai pada</label><input name="due" type="date" value="${atDay(1, 6)}" required></div></div><div class="modal-actions"><button type="button" class="btn btn-light" data-cancel>Batalkan</button><button class="btn btn-primary">Simpan target</button></div>`,
      (d) => {
        state.goals.push({ id: `g${Date.now()}`, name: d.name, target: Number(d.target), saved: Number(d.saved), due: d.due, icon: ['✦', '✈️', '🏡', '💻'][state.goals.length % 4] });
        save();
        closeModal();
        render();
        toast('Target tabungan berhasil dibuat.');
      }
    );
  }

  function addSavingsModal(goal) {
    openModal(
      'Tambah tabungan',
      `Progres untuk ${goal.name}.`,
      `<div class="field"><label>Nominal yang ditabung (Rp)</label><input name="amount" type="number" min="1" max="${Math.max(1, goal.target - goal.saved)}" placeholder="0" required></div><div class="modal-actions"><button type="button" class="btn btn-light" data-cancel>Batalkan</button><button class="btn btn-primary">Perbarui progres</button></div>`,
      (d) => {
        const amt = Number(d.amount);
        if (amt <= 0) {
          toast('Masukkan nominal yang valid.');
          return;
        }
        goal.saved = Math.min(goal.target, goal.saved + amt);
        save();
        closeModal();
        render();
        toast('Progres tabungan diperbarui.');
      }
    );
  }

  function billModal() {
    openModal(
      'Tambah tagihan',
      'Catat pembayaran rutin agar tidak terlewat.',
      `<div class="form-grid"><div class="field full"><label>Nama tagihan</label><input name="name" maxlength="50" placeholder="Contoh: Internet rumah" required></div><div class="field"><label>Nominal (Rp)</label><input name="amount" type="number" min="1" placeholder="0" required></div><div class="field"><label>Kategori</label><select name="category"><option>Utilitas</option><option>Internet</option><option>Langganan</option><option>Kesehatan</option><option>Pendidikan</option><option>Lainnya</option></select></div><div class="field full"><label>Tanggal jatuh tempo</label><input name="due" type="date" value="${atDay(20)}" required></div></div><div class="modal-actions"><button type="button" class="btn btn-light" data-cancel>Batalkan</button><button class="btn btn-primary">Simpan tagihan</button></div>`,
      (d) => {
        state.bills.push({ id: `bill${Date.now()}`, name: d.name, amount: Number(d.amount), due: d.due, paid: false, category: d.category });
        save();
        closeModal();
        render();
        toast('Tagihan berhasil ditambahkan.');
      }
    );
  }

  document.getElementById('navigation').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page]');
    if (btn) setPage(btn.dataset.page);
  });

  document.addEventListener('click', (e) => {
    const page = e.target.closest('[data-page-link]');
    if (page) {
      setPage(page.dataset.pageLink);
      return;
    }
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action) {
      if (action === 'transaction') transactionModal();
      if (action === 'wallet') walletModal();
      if (action === 'transfer') transferModal();
      if (action === 'budget') budgetModal();
      if (action === 'goal') goalModal();
      if (action === 'bill') billModal();
      return;
    }
    if (e.target.closest('[data-cancel]') || e.target.id === 'modal-close') {
      closeModal();
      return;
    }
    const edit = e.target.closest('[data-edit-tx]');
    if (edit) {
      const tx = state.transactions.find((t) => t.id === edit.dataset.editTx);
      if (tx) transactionModal(tx);
      return;
    }
    const del = e.target.closest('[data-delete-tx]');
    if (del) {
      const tx = state.transactions.find((t) => t.id === del.dataset.deleteTx);
      if (tx && confirm('Hapus transaksi ini? Saldo dompet akan disesuaikan.')) {
        const w = wallet(tx.walletId);
        if (w) w.balance += tx.type === 'income' ? -tx.amount : tx.amount;
        state.transactions = state.transactions.filter((t) => t.id !== tx.id);
        save();
        render();
        toast('Transaksi dihapus dan saldo disesuaikan.');
      }
      return;
    }
    const ew = e.target.closest('[data-edit-wallet]');
    if (ew) {
      const w = wallet(ew.dataset.editWallet);
      if (w) walletModal(w);
      return;
    }
    const eb = e.target.closest('[data-edit-balance]');
    if (eb) {
      const w = wallet(eb.dataset.editBalance);
      if (w) walletBalanceModal(w);
      return;
    }
    const dw = e.target.closest('[data-delete-wallet]');
    if (dw) {
      const w = wallet(dw.dataset.deleteWallet);
      if (w && confirm(`Hapus dompet "${w.name}"? Saldo dompet ini akan ikut hilang dari total saldo.`)) {
        state.wallets = state.wallets.filter((x) => x.id !== w.id);
        save();
        render();
        toast('Dompet dihapus.');
      }
      return;
    }
    const db = e.target.closest('[data-delete-budget]');
    if (db) {
      state.budgets = state.budgets.filter((x) => x.id !== db.dataset.deleteBudget);
      save();
      render();
      toast('Anggaran dihapus.');
      return;
    }
    const ag = e.target.closest('[data-add-savings]');
    if (ag) {
      const g = state.goals.find((x) => x.id === ag.dataset.addSavings);
      if (g) addSavingsModal(g);
      return;
    }
    const dg = e.target.closest('[data-delete-goal]');
    if (dg) {
      state.goals = state.goals.filter((x) => x.id !== dg.dataset.deleteGoal);
      save();
      render();
      toast('Target tabungan dihapus.');
      return;
    }
    const pb = e.target.closest('[data-pay-bill]');
    if (pb) {
      const b = state.bills.find((x) => x.id === pb.dataset.payBill);
      if (b) {
        b.paid = true;
        save();
        render();
        toast('Tagihan ditandai lunas.');
      }
      return;
    }
    const xb = e.target.closest('[data-delete-bill]');
    if (xb) {
      state.bills = state.bills.filter((x) => x.id !== xb.dataset.deleteBill);
      save();
      render();
      toast('Tagihan dihapus.');
      return;
    }
  });

  document.getElementById('quick-budget').addEventListener('click', budgetModal);
  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
  ['tx-search', 'filter-month', 'filter-wallet', 'filter-category'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderTransactions);
  });

  render();
})();