// Mendapatkan elemen HTML
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const completedList = document.getElementById('completedList');
const dateTimeDisplay = document.getElementById('date-time-display');

// Array Warna Lucu untuk background dinamis (tetap sama)
const funColors = [
    '#ff99c8', // Pink
    '#ffbe0b', // Kuning
    '#3a86ff', // Biru
    '#fb5607', // Oranye
    '#8338ec', // Ungu
    '#06d6a0', // Hijau Mint
];

// Panggil fungsi untuk memperbarui waktu dan background saat dimuat
updateDateTime();
setInterval(updateDateTime, 1000); 
changeBodyBackground();

// --- FUNGSI LOCAL STORAGE BARU ---

// 1. Fungsi untuk menyimpan data ke LocalStorage
function saveTasks() {
    // Ambil semua elemen <li> di kedua daftar
    const allListItems = Array.from(taskList.children).concat(Array.from(completedList.children));
    
    // Konversi setiap tugas menjadi objek data yang mudah disimpan
    const tasks = allListItems.map(listItem => {
        const taskText = listItem.querySelector('.task-text').textContent;
        const timeAdded = listItem.querySelector('.time-added') ? listItem.querySelector('.time-added').textContent.replace('(Ditambah: ', '').replace(')', '').trim() : '';
        const isCompleted = listItem.classList.contains('completed');
        const completionTimeElement = listItem.querySelector('.completion-time');
        const completionTime = completionTimeElement ? completionTimeElement.textContent.replace('(Selesai pada: ', '').replace('✅)', '').trim() : '';

        return {
            text: taskText,
            added: timeAdded,
            completed: isCompleted,
            completedTime: completionTime
        };
    });

    // Simpan array objek ke LocalStorage dalam format JSON
    localStorage.setItem('todoListTasks', JSON.stringify(tasks));
}

// 2. Fungsi untuk memuat data dari LocalStorage
function loadTasks() {
    const data = localStorage.getItem('todoListTasks');
    if (!data) return;

    const tasks = JSON.parse(data);
    
    // Hapus konten lama (sebelum dimuat)
    taskList.innerHTML = '';
    completedList.innerHTML = '';

    tasks.forEach(task => {
        // Panggil fungsi createListItem untuk membuat elemen <li> dari data
        createListItem(task.text, task.added, task.completed, task.completedTime);
    });
}

// --- FUNGSI PEMBANTU BARU (untuk memuat dan menambahkan tugas) ---

function createListItem(text, addedTime, isCompleted = false, completedTime = '') {
    const listItem = document.createElement('li');
    
    // Tentukan innerHTML berdasarkan status selesai
    let completionHtml = '';
    if (isCompleted && completedTime) {
        completionHtml = `<span class="completion-time"> (Selesai pada: ${completedTime} ✅)</span>`;
    }

    listItem.innerHTML = `
        <span class="task-text">${text}</span>
        <span class="time-added"> (Ditambah: ${addedTime})</span>
        ${completionHtml}
        <div>
            <button class="complete-btn">✔️ Selesai</button> 
            <button class="edit-btn">✏️ Edit</button>
            <button class="delete-btn">❌ Hapus</button>
        </div>
    `;
    
    // Tambahkan class 'completed' jika statusnya true
    if (isCompleted) {
        listItem.classList.add('completed');
    }

    // --- Tambahkan Event Listeners (Harus Dibuat Ulang Setiap Kali Item Dibuat) ---
    const taskTextSpan = listItem.querySelector('.task-text');
    
    const completeButton = listItem.querySelector('.complete-btn');
    completeButton.addEventListener('click', function(event) {
        event.stopPropagation();
        toggleComplete(listItem, taskTextSpan);
        saveTasks(); // Simpan setiap kali status berubah
    });
    
    const editButton = listItem.querySelector('.edit-btn');
    editButton.addEventListener('click', function(event) {
        event.stopPropagation(); 
        enableEdit(listItem);
    });
    
    const deleteButton = listItem.querySelector('.delete-btn');
    deleteButton.addEventListener('click', function(event) {
        event.stopPropagation(); 
        listItem.remove();
        saveTasks(); // Simpan setiap kali dihapus
    });

    // Tambahkan ke daftar yang sesuai
    if (isCompleted) {
        completedList.appendChild(listItem);
    } else {
        taskList.appendChild(listItem);
    }
}

// --- FUNGSI INTI (Revisi untuk menggunakan createListItem) ---

// Fungsi untuk menambahkan tugas baru (Revisi)
function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        alert("Mohon masukkan tugas terlebih dahulu!");
        return;
    }
    
    const now = new Date();
    const timeAdded = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    // Buat item tugas baru
    createListItem(text, timeAdded);

    // Kosongkan input dan simpan
    taskInput.value = "";
    taskInput.focus();
    saveTasks(); // Simpan setiap kali tugas baru ditambahkan
}


// Fungsi toggleComplete (Revisi agar memanggil saveTasks)
function toggleComplete(listItem, taskText) {
    if (listItem.classList.contains('completed')) {
        // Jika sudah selesai, kembalikan ke daftar tugas aktif
        listItem.classList.remove('completed');
        
        // Hapus waktu selesai dan pindahkan
        const completionTime = listItem.querySelector('.completion-time');
        if (completionTime) completionTime.remove();
        taskList.appendChild(listItem);

    } else {
        // Jika belum selesai, tandai selesai dan pindahkan ke riwayat
        listItem.classList.add('completed');

        // Tambahkan waktu penyelesaian
        const now = new Date();
        const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

        let completionTime = listItem.querySelector('.completion-time');
        if (!completionTime) {
            completionTime = document.createElement('span');
            completionTime.className = 'completion-time';
            taskText.insertAdjacentElement('afterend', completionTime); 
        }
        completionTime.textContent = ` (Selesai pada: ${timeString} ✅)`;
        
        // Pindahkan ke daftar selesai
        completedList.appendChild(listItem);
    }
    saveTasks(); // Panggil saveTasks setelah toggle status
}


// Fungsi enableEdit (Revisi agar memanggil saveTasks setelah edit selesai)
function enableEdit(listItem) {
    const taskTextSpan = listItem.querySelector('.task-text');
    const originalText = taskTextSpan.textContent;
    
    if (listItem.querySelector('input[type="text"]')) {
        return; 
    }

    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.value = originalText;
    editInput.className = 'edit-input';

    const timeAddedSpan = listItem.querySelector('.time-added');
    
    // ... (kode penggantian input tetap sama) ...
    listItem.replaceChild(editInput, taskTextSpan);
    const actionContainer = listItem.querySelector('div');
    actionContainer.style.display = 'none';
    if (timeAddedSpan) timeAddedSpan.style.display = 'none';

    editInput.focus();
    editInput.setSelectionRange(editInput.value.length, editInput.value.length);

    const saveEdit = function() {
        const newText = editInput.value.trim();
        
        if (newText === "") {
            alert("Tugas tidak boleh kosong!");
            taskTextSpan.textContent = originalText;
        } else {
            taskTextSpan.textContent = newText;
        }
        
        // Kembalikan <span>
        listItem.replaceChild(taskTextSpan, editInput);
        actionContainer.style.display = 'flex';
        if (timeAddedSpan) timeAddedSpan.style.display = 'inline';

        editInput.removeEventListener('blur', saveEdit);
        editInput.removeEventListener('keypress', handleKeyPress);

        saveTasks(); // PENTING: Simpan perubahan setelah edit selesai!
    };

    const handleKeyPress = function(event) {
        if (event.key === 'Enter') {
            saveEdit();
        }
    };

    editInput.addEventListener('blur', saveEdit);
    editInput.addEventListener('keypress', handleKeyPress);
}

// --- FUNGSI LAINNYA (TIDAK BERUBAH) ---

function updateDateTime() {
    const now = new Date();
    // ... (kode updateDateTime tetap sama) ...
    const dateString = now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    dateTimeDisplay.innerHTML = `
        <table style="width: 100%; text-align: center; border-collapse: collapse; margin-top: 10px;">
            <tr style="background-color: #ffbe0b; color: white;">
                <td style="padding: 5px; border-radius: 5px 0 0 5px;">HARI</td>
                <td style="padding: 5px;">TANGGAL</td>
                <td style="padding: 5px;">BULAN</td>
                <td style="padding: 5px; border-radius: 0 5px 5px 0;">WAKTU</td>
            </tr>
            <tr style="background-color: #ffe0f0; color: #ff006e; font-weight: bold;">
                <td style="padding: 5px;">${now.toLocaleDateString('id-ID', { weekday: 'long' })}</td>
                <td style="padding: 5px;">${now.getDate()}</td>
                <td style="padding: 5px;">${now.toLocaleDateString('id-ID', { month: 'long' })}</td>
                <td style="padding: 5px;">${now.toLocaleTimeString('id-ID')}</td>
            </tr>
        </table>
    `;
}

function changeBodyBackground() {
    const randomIndex = Math.floor(Math.random() * funColors.length);
    const selectedColor = funColors[randomIndex];
    document.getElementById('dynamic-bg').style.backgroundColor = selectedColor + '33';
    document.querySelector('.container').style.boxShadow = `10px 10px 0px 0px ${selectedColor}`;
    document.querySelector('.container').style.borderColor = selectedColor;
}

// Panggil fungsi loadTasks() di akhir file agar data dimuat saat halaman selesai di-load
loadTasks();