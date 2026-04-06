const fs = require('fs');
const path = require('path');
const { BrowserWindow } = require('@electron/remote');

// DOM elemanları
const listeDiv = document.getElementById('liste');
const yibfInput = document.getElementById('yibfInput');
const yibfError = document.getElementById('yibfError');
const searchInput = document.getElementById('searchInput');
const selectAllBtn = document.getElementById('selectAll');
const deselectAllBtn = document.getElementById('deselectAll');
const selectionCount = document.getElementById('selectionCount');
const listeLoading = document.getElementById('listeLoading');
const gonderBtn = document.getElementById('gonderBtn');
const selectedPreview = document.getElementById('selectedPreview');

let checkboxes = [];

// Personel listesini getir
function listeyiGetir() {
  const dosyaYolu = path.join(__dirname, 'personeller.json');
  listeLoading.classList.remove('hidden');

  fs.readFile(dosyaYolu, 'utf8', (err, data) => {
    listeLoading.classList.add('hidden');
    if (err) return console.error(err);

    const personeller = JSON.parse(data);
    listeDiv.innerHTML = "";

    personeller.forEach((p, index) => {
      const label = document.createElement('label');
      label.className = "block mb-1";

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = JSON.stringify(p);
      checkbox.id = `cb_${index}`;

      checkbox.addEventListener('change', () => {
        updateCount();
        updateSelectedPreview();
      });

      label.appendChild(checkbox);
      label.appendChild(document.createTextNode(" " + p.adSoyad));

      listeDiv.appendChild(label);
    });

    checkboxes = document.querySelectorAll('#liste input[type=checkbox]');
    updateCount();
    updateSelectedPreview();
  });
}

// Seçim sayısını güncelle
function updateCount() {
  const count = document.querySelectorAll('#liste input[type=checkbox]:checked').length;
  selectionCount.textContent = `${count} seçildi`;
}

// Seçilenleri önizleme listesine ekle
function updateSelectedPreview() {
  selectedPreview.innerHTML = '';
  checkboxes.forEach(cb => {
    if (cb.checked) {
      const li = document.createElement('li');
      li.textContent = JSON.parse(cb.value).adSoyad;
      selectedPreview.appendChild(li);
    }
  });
}

// Tümünü seç / temizle
selectAllBtn.addEventListener('click', () => {
  checkboxes.forEach(cb => cb.checked = true);
  updateCount();
  updateSelectedPreview();
});

deselectAllBtn.addEventListener('click', () => {
  checkboxes.forEach(cb => cb.checked = false);
  updateCount();
  updateSelectedPreview();
});

// Filtreleme
searchInput.addEventListener('input', () => {
  const term = searchInput.value.toLowerCase();
  checkboxes.forEach(cb => {
    const label = cb.parentElement;
    label.style.display = cb.nextSibling.textContent.toLowerCase().includes(term) ? 'block' : 'none';
  });
});

// Listeyi gönder
gonderBtn.addEventListener('click', () => {
  const yibf = yibfInput.value.trim();

  if (!yibf) {
    yibfError.classList.remove('hidden');
    yibfInput.focus();
    return;
  } else {
    yibfError.classList.add('hidden');
  }

  const secilen = [];
  checkboxes.forEach(cb => {
    if (cb.checked) secilen.push(JSON.parse(cb.value));
  });

  if (secilen.length === 0) {
    alert('Lütfen en az bir personel seçin!');
    return;
  }

  const win = new BrowserWindow({
    width: 700,
    height: 500,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile('result.html');

  win.webContents.once('did-finish-load', () => {
    win.webContents.send('secimler', { yibf, personeller: secilen });
  });
});

window.onload = listeyiGetir;