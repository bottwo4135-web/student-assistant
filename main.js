// main.js - Smart Student Assistant (FINAL SWEET PINK)

document.addEventListener('DOMContentLoaded', () => {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = {
        timetable: document.getElementById('timetable-section'),
        reminders: document.getElementById('reminders-section'),
        notes: document.getElementById('notes-section'),
        notifications: document.getElementById('notifications-section')
    };

    const forms = {
        timetable: document.getElementById('timetable-form'),
        reminder: document.getElementById('reminder-form'),
        note: document.getElementById('note-form')
    };

    const containers = {
        timetable: document.getElementById('timetable-container'),
        reminders: document.getElementById('reminders-list'),
        notes: document.getElementById('notes-list'),
        notifications: document.getElementById('notifications-list')
    };

    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.textContent.toLowerCase().replace(' ', '-');
            showSection(target);
            highlightNav(btn);
        });
    });

    function showSection(sectionName) {
        Object.values(sections).forEach(sec => sec.style.display = 'none');
        const targetSection = {
            timetable: sections.timetable,
            reminders: sections.reminders,
            notes: sections.notes,
            notifications: sections.notifications
        }[sectionName];
        if (targetSection) targetSection.style.display = 'block';
        loadSectionData(sectionName);
    }

    function highlightNav(activeBtn) {
        navButtons.forEach(b => b.classList.remove('active'));
        activeBtn.classList.add('active');
    }

    function loadData(key, defaultValue = []) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error('Error loading data:', e);
            return defaultValue;
        }
    }

    function saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
        } catch (e) {
            console.error('Error saving data:', e);
        }
    }

    // Timetable
    let timetable = loadData('timetable', []);

    forms.timetable.addEventListener('submit', e => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const entry = {
            id: Date.now(),
            subject: formData.get('subject'),
            time: formData.get('time'),
            location: formData.get('location'),
            day: formData.get('day')
        };
        timetable.push(entry);
        saveData('timetable', timetable);
        renderTimetable();
        e.target.reset();
    });

    function renderTimetable() {
        containers.timetable.innerHTML = '';
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        days.forEach(day => {
            const dayEntries = timetable.filter(t => t.day === day);
            if (dayEntries.length === 0) return;

            const dayDiv = document.createElement('div');
            dayDiv.className = 'day-group';
            dayDiv.innerHTML = `<h3>${day}</h3>`;

            dayEntries.sort((a, b) => a.time.localeCompare(b.time)).forEach(entry => {
                const item = document.createElement('div');
                item.className = 'timetable-item';
                item.innerHTML = `
                    <div>
                        <strong>${entry.subject}</strong> at ${formatTime(entry.time)}<br>
                        <small>${entry.location}</small>
                    </div>
                    <button class="delete-btn" data-id="${entry.id}">X</button>
                `;
                dayDiv.appendChild(item);
            });
            containers.timetable.appendChild(dayDiv);
        });

        containers.timetable.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                timetable = timetable.filter(t => t.id !== id);
                saveData('timetable', timetable);
                renderTimetable();
            });
        });
    }

    // Reminders
    let reminders = loadData('reminders', []);

    forms.reminder.addEventListener('submit', e => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const datetime = formData.get('datetime');
        const reminder = {
            id: Date.now(),
            title: formData.get('title'),
            datetime: datetime,
            timestamp: new Date(datetime).getTime()
        };
        reminders.push(reminder);
        saveData('reminders', reminders);
        renderReminders();
        e.target.reset();
    });

    function renderReminders() {
        containers.reminders.innerHTML = '';
        const now = Date.now();
        const activeReminders = reminders.filter(r => r.timestamp > now);
        const pastReminders = reminders.filter(r => r.timestamp <= now);

        [...activeReminders, ...pastReminders].forEach(reminder => {
            const item = document.createElement('div');
            item.className = `reminder-item ${reminder.timestamp <= now ? 'past' : ''}`;
            const timeStr = new Date(reminder.datetime).toLocaleString();
            item.innerHTML = `
                <div>
                    <strong>${reminder.title}</strong><br>
                    <small>${timeStr}</small>
                </div>
                <button class="delete-btn" data-id="${reminder.id}">X</button>
            `;
            containers.reminders.appendChild(item);
        });

        containers.reminders.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                reminders = reminders.filter(r => r.id !== id);
                saveData('reminders', reminders);
                renderReminders();
            });
        });
    }

    setInterval(checkReminders, 60000);
    function checkReminders() {
        const now = Date.now();
        reminders.forEach(reminder => {
            if (reminder.timestamp > now - 60000 && reminder.timestamp <= now + 60000) {
                if (Notification.permission === 'granted') {
                    new Notification('Reminder: ' + reminder.title, {
                        body: new Date(reminder.datetime).toLocaleString()
                    });
                }
                addNotification(`Reminder: ${reminder.title}`, `Due at ${new Date(reminder.datetime).toLocaleTimeString()}`);
            }
        });
    }

    // Notes
    let notes = loadData('notes', []);

    forms.note.addEventListener('submit', e => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const note = {
            id: Date.now(),
            subject: formData.get('subject'),
            content: formData.get('note'),
            date: new Date().toLocaleDateString()
        };
        notes.unshift(note);
        saveData('notes', notes);
        renderNotes();
        e.target.reset();
    });

    function renderNotes() {
        containers.notes.innerHTML = '';
        notes.forEach(note => {
            const item = document.createElement('div');
            item.className = 'note-item';
            item.innerHTML = `
                <div class="note-header">
                    <strong>${note.subject}</strong>
                    <small>${note.date}</small>
                </div>
                <p>${note.content.replace(/\n/g, '<br>')}</p>
                <button class="delete-btn" data-id="${note.id}">X</button>
            `;
            containers.notes.appendChild(item);
        });

        containers.notes.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                notes = notes.filter(n => n.id !== id);
                saveData('notes', notes);
                renderNotes();
            });
        });
    }

    // Notifications
    function addNotification(title, body) {
        const notification = {
            id: Date.now(),
            title,
            body,
            time: new Date().toLocaleTimeString()
        };
        let notifications = loadData('notifications', []);
        notifications.unshift(notification);
        if (notifications.length > 50) notifications.pop();
        saveData('notifications', notifications);
        renderNotifications();
    }

    function renderNotifications() {
        let notifications = loadData('notifications', []);
        containers.notifications.innerHTML = notifications.length === 0
            ? '<p>No notifications yet.</p>'
            : '';
        notifications.forEach(notif => {
            const item = document.createElement('div');
            item.className = 'notification-item';
            item.innerHTML = `
                <div>
                    <strong>${notif.title}</strong><br>
                    <small>${notif.body} • ${notif.time}</small>
                </div>
            `;
            containers.notifications.appendChild(item);
        });
    }

    function loadSectionData(section) {
        if (section === 'timetable') renderTimetable();
        else if (section === 'reminders') renderReminders();
        else if (section === 'notes') renderNotes();
        else if (section === 'notifications') renderNotifications();
    }

    function formatTime(time) {
        const [h, m] = time.split(':');
        const hour = parseInt(h);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${m} ${ampm}`;
    }

    showSection('timetable');
    highlightNav(navButtons[0]);
    checkReminders();
});