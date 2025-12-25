(function() {
    'use strict';

    const state = {
        timer: null,
        isRunning: false,
        isPaused: false,
        timeLeft: 25 * 60,
        defaultFocusTime: 25,
        focusTime: 25 * 60,
        shortBreakTime: 5 * 60,
        longBreakTime: 15 * 60,
        sessionsUntilLongBreak: 4,
        completedSessions: 0,
        currentMode: 'focus',
        todoItems: JSON.parse(localStorage.getItem('studyTodoItems')) || [],
        currentTheme: localStorage.getItem('studyTheme') || 'light'
    };

    const DOM = {
        timerDisplay: document.getElementById('timer'),
        timerStatus: document.getElementById('timerStatus'),
        startBtn: document.getElementById('startBtn'),
        pauseBtn: document.getElementById('pauseBtn'),
        resetBtn: document.getElementById('resetBtn'),
        settingsBtn: document.getElementById('settingsBtn'),
        studyTimeInput: document.getElementById('studyTime'),
        applyTimeBtn: document.getElementById('applyTime'),
        quoteDisplay: document.getElementById('quoteDisplay'),
        quoteAuthor: document.getElementById('quoteAuthor'),
        themeToggle: document.querySelector('[data-theme-toggle]'),
        character: document.getElementById('character'),
        todoInput: document.getElementById('todoInput'),
        addTodoBtn: document.getElementById('addTodoBtn'),
        todoList: document.getElementById('todoList'),
        chatToggle: document.getElementById('chatToggle'),
        chatbotContainer: document.getElementById('chatbotContainer'),
        closeChat: document.getElementById('closeChat'),
        chatMessages: document.getElementById('chatMessages'),
        chatInput: document.getElementById('chatInput'),
        sendChatBtn: document.getElementById('sendChatBtn'),
        settingsModal: document.getElementById('settingsModal'),
        closeModal: document.getElementById('closeModal'),
        focusTimeInput: document.getElementById('focusTime'),
        shortBreakInput: document.getElementById('shortBreak'),
        longBreakInput: document.getElementById('longBreak'),
        sessionsInput: document.getElementById('sessionsUntilLong'),
        saveSettingsBtn: document.getElementById('saveSettings')
    };

    function init() {
        setupEventListeners();
        updateTimerDisplay();
        renderTodoList();
        setupTheme();
        showRandomQuote();
        updateCharacterAnimation();
    }

    function setupEventListeners() {
        DOM.startBtn.addEventListener('click', startTimer);
        DOM.pauseBtn.addEventListener('click', pauseTimer);
        DOM.resetBtn.addEventListener('click', resetTimer);
        DOM.settingsBtn.addEventListener('click', () => DOM.settingsModal.style.display = 'flex');
        DOM.applyTimeBtn.addEventListener('click', applyCustomTime);
        DOM.closeModal.addEventListener('click', () => DOM.settingsModal.style.display = 'none');
        DOM.saveSettingsBtn.addEventListener('click', saveSettings);
        DOM.themeToggle.addEventListener('click', toggleTheme);
        DOM.addTodoBtn.addEventListener('click', addTodoItem);
        DOM.todoInput.addEventListener('keypress', (e) => e.key === 'Enter' && addTodoItem());
        DOM.chatToggle.addEventListener('click', toggleChat);
        DOM.closeChat.addEventListener('click', () => {
            DOM.chatbotContainer.style.display = 'none';
            DOM.chatToggle.style.display = 'block';
        });
        DOM.sendChatBtn.addEventListener('click', sendChatMessage);
        DOM.chatInput.addEventListener('keypress', (e) => e.key === 'Enter' && !e.shiftKey && sendChatMessage());

        DOM.settingsModal.addEventListener('click', (e) => {
            if (e.target === DOM.settingsModal) DOM.settingsModal.style.display = 'none';
        });

        window.addEventListener('beforeunload', () => {
            localStorage.setItem('studyTodoItems', JSON.stringify(state.todoItems));
        });
    }

    function startTimer() {
        if (state.isRunning) return;
        
        state.isRunning = true;
        state.isPaused = false;
        DOM.startBtn.disabled = true;
        DOM.pauseBtn.disabled = false;
        DOM.timerStatus.textContent = state.currentMode === 'focus' ? 'Focus Time - Running' : 'Break Time - Running';
        
        state.timer = setInterval(() => {
            state.timeLeft--;
            updateTimerDisplay();
            
            if (state.timeLeft <= 0) {
                finishTimer();
            }
        }, 1000);
        
        updateCharacterAnimation();
    }

    function pauseTimer() {
        if (!state.isRunning) return;
        
        state.isRunning = false;
        state.isPaused = true;
        clearInterval(state.timer);
        DOM.startBtn.disabled = false;
        DOM.pauseBtn.disabled = true;
        DOM.timerStatus.textContent = state.currentMode === 'focus' ? 'Focus Time - Paused' : 'Break Time - Paused';
        
        updateCharacterAnimation();
    }

    function resetTimer() {
        clearInterval(state.timer);
        state.isRunning = false;
        state.isPaused = false;
        DOM.startBtn.disabled = false;
        DOM.pauseBtn.disabled = true;
        
        if (state.currentMode === 'focus') {
            state.timeLeft = state.focusTime;
        } else if (state.currentMode === 'shortBreak') {
            state.timeLeft = state.shortBreakTime;
        } else {
            state.timeLeft = state.longBreakTime;
        }
        
        updateTimerDisplay();
        DOM.timerStatus.textContent = state.currentMode === 'focus' ? 'Focus Time' : 'Break Time';
        updateCharacterAnimation();
    }

    function finishTimer() {
        clearInterval(state.timer);
        state.isRunning = false;
        DOM.startBtn.disabled = false;
        DOM.pauseBtn.disabled = true;
        
        playCompletionSound();
        showCompletionNotification();
        showRandomQuote();
        
        if (state.currentMode === 'focus') {
            state.completedSessions++;
            
            if (state.completedSessions % state.sessionsUntilLongBreak === 0) {
                state.currentMode = 'longBreak';
                state.timeLeft = state.longBreakTime;
                DOM.timerStatus.textContent = 'Long Break';
                showMessage("Great work! You've completed " + state.completedSessions + " focus sessions. Time for a long break!");
            } else {
                state.currentMode = 'shortBreak';
                state.timeLeft = state.shortBreakTime;
                DOM.timerStatus.textContent = 'Short Break';
                showMessage("Focus session complete! Time for a short break.");
            }
        } else {
            state.currentMode = 'focus';
            state.timeLeft = state.focusTime;
            DOM.timerStatus.textContent = 'Focus Time';
            showMessage("Break's over! Ready for another focus session?");
            
            DOM.chatToggle.style.display = 'block';
        }
        
        updateTimerDisplay();
        updateCharacterAnimation();
        cheerCharacter();
    }

    function applyCustomTime() {
        const minutes = parseInt(DOM.studyTimeInput.value);
        if (isNaN(minutes) || minutes < 1 || minutes > 90) {
            alert('Please enter a valid number between 1 and 90 minutes.');
            return;
        }
        
        state.focusTime = minutes * 60;
        if (state.currentMode === 'focus') {
            state.timeLeft = state.focusTime;
            updateTimerDisplay();
        }
        
        showMessage("Study time set to " + minutes + " minutes.");
    }

    function saveSettings() {
        state.focusTime = parseInt(DOM.focusTimeInput.value) * 60;
        state.shortBreakTime = parseInt(DOM.shortBreakInput.value) * 60;
        state.longBreakTime = parseInt(DOM.longBreakInput.value) * 60;
        state.sessionsUntilLongBreak = parseInt(DOM.sessionsInput.value);
        
        if (state.currentMode === 'focus') {
            state.timeLeft = state.focusTime;
        } else if (state.currentMode === 'shortBreak') {
            state.timeLeft = state.shortBreakTime;
        } else {
            state.timeLeft = state.longBreakTime;
        }
        
        updateTimerDisplay();
        DOM.settingsModal.style.display = 'none';
        showMessage("Settings saved successfully!");
    }

    function updateTimerDisplay() {
        const minutes = Math.floor(state.timeLeft / 60);
        const seconds = state.timeLeft % 60;
        DOM.timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        if (state.timeLeft <= 60 && state.isRunning) {
            DOM.timerDisplay.style.color = 'var(--color-secondary)';
            DOM.timerDisplay.style.fontWeight = '800';
            if (state.timeLeft <= 10) {
                DOM.timerDisplay.classList.add('pulse');
            }
        } else {
            DOM.timerDisplay.style.color = '';
            DOM.timerDisplay.style.fontWeight = '';
            DOM.timerDisplay.classList.remove('pulse');
        }
    }

    function setupTheme() {
        const savedTheme = localStorage.getItem('studyTheme');
        const systemSettingDark = window.matchMedia("(prefers-color-scheme: dark)");
        
        let theme = 'light';
        if (savedTheme) {
            theme = savedTheme;
        } else if (systemSettingDark.matches) {
            theme = 'dark';
        }
        
        document.documentElement.setAttribute('data-theme', theme);
        state.currentTheme = theme;
        
        const icon = DOM.themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        DOM.themeToggle.setAttribute('aria-label', `Change to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    }

    function toggleTheme() {
        const newTheme = state.currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        state.currentTheme = newTheme;
        localStorage.setItem('studyTheme', newTheme);
        
        const icon = DOM.themeToggle.querySelector('i');
        icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        DOM.themeToggle.setAttribute('aria-label', `Change to ${newTheme === 'dark' ? 'light' : 'dark'} theme`);
    }

    function showRandomQuote() {
        const quote = getRandomStudyQuote();
        DOM.quoteDisplay.textContent = `"${quote.quote}"`;
        DOM.quoteAuthor.textContent = `- ${quote.author}`;
    }

    function updateCharacterAnimation() {
        const character = DOM.character.querySelector('.study-character');
        
        if (state.isRunning) {
            character.classList.add('studying-active');
            character.style.animationPlayState = 'running';
        } else if (state.isPaused) {
            character.classList.remove('studying-active');
            character.style.animationPlayState = 'paused';
        } else {
            character.classList.remove('studying-active');
            character.style.animationPlayState = 'running';
        }
    }

    function cheerCharacter() {
        const character = DOM.character;
        character.classList.add('cheer');
        setTimeout(() => character.classList.remove('cheer'), 2000);
    }

    function addTodoItem() {
        const text = DOM.todoInput.value.trim();
        if (!text) return;
        
        const newItem = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        state.todoItems.push(newItem);
        DOM.todoInput.value = '';
        renderTodoList();
        saveTodoItems();
    }

    function renderTodoList() {
        DOM.todoList.innerHTML = '';
        
        state.todoItems.forEach(item => {
            const li = document.createElement('li');
            li.className = `todo-item ${item.completed ? 'completed' : ''}`;
            li.dataset.id = item.id;
            
            li.innerHTML = `
                <div class="todo-item-content">
                    <input type="checkbox" class="todo-checkbox" ${item.completed ? 'checked' : ''}>
                    <span class="todo-text">${item.text}</span>
                </div>
                <button class="delete-todo" aria-label="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            
            const checkbox = li.querySelector('.todo-checkbox');
            checkbox.addEventListener('change', () => toggleTodoItem(item.id));
            
            const deleteBtn = li.querySelector('.delete-todo');
            deleteBtn.addEventListener('click', () => deleteTodoItem(item.id));
            
            DOM.todoList.appendChild(li);
        });
    }

    function toggleTodoItem(id) {
        const item = state.todoItems.find(item => item.id === id);
        if (item) {
            item.completed = !item.completed;
            renderTodoList();
            saveTodoItems();
        }
    }

    function deleteTodoItem(id) {
        state.todoItems = state.todoItems.filter(item => item.id !== id);
        renderTodoList();
        saveTodoItems();
    }

    function saveTodoItems() {
        localStorage.setItem('studyTodoItems', JSON.stringify(state.todoItems));
    }

    function toggleChat() {
        if (DOM.chatbotContainer.style.display === 'flex') {
            DOM.chatbotContainer.style.display = 'none';
            DOM.chatToggle.style.display = 'block';
        } else {
            DOM.chatbotContainer.style.display = 'flex';
            DOM.chatToggle.style.display = 'none';
            DOM.chatInput.focus();
        }
    }

    async function sendChatMessage() {
        const message = DOM.chatInput.value.trim();
        if (!message) return;
        
        addChatMessage(message, 'outgoing');
        DOM.chatInput.value = '';
        
        const thinkingMsg = addChatMessage('Thinking...', 'incoming');
        
        try {
            const response = await getAIResponse(message);
            thinkingMsg.querySelector('p').textContent = response;
        } catch (error) {
            console.error('Chat error:', error);
            thinkingMsg.querySelector('p').textContent = "Sorry, I couldn't process your request. Please try again.";
        }
        
        DOM.chatMessages.scrollTop = DOM.chatMessages.scrollHeight;
    }

    function addChatMessage(text, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.innerHTML = `<p>${text}</p>`;
        DOM.chatMessages.appendChild(messageDiv);
        return messageDiv;
    }

    async function getAIResponse(userMessage) {
        const API_KEY = "YOUR_OPENAI_API_KEY_HERE";
        const API_URL = "https://api.openai.com/v1/chat/completions";
        
        if (!API_KEY || API_KEY === "YOUR_OPENAI_API_KEY_HERE") {
            return "Please add your OpenAI API key to enable AI advice. Get a key from platform.openai.com and replace 'YOUR_OPENAI_API_KEY_HERE' in script.js.";
        }
        
        const systemPrompt = `You are a helpful and encouraging study assistant. The user has just finished a study session using a Pomodoro timer. Provide concise, motivational advice, study tips, or answer questions about productivity and learning. Keep responses under 100 words.`;
        
        const requestBody = {
            model: "gpt-3.5-turbo",
            messages: [
                {role: "system", content: systemPrompt},
                {role: "user", content: userMessage}
            ],
            max_tokens: 150,
            temperature: 0.7
        };
        
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }
        
        const data = await response.json();
        return data.choices[0].message.content.trim();
    }

    function playCompletionSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.2);
            oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.4);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.6);
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.6);
        } catch (e) {
            console.log("Audio context not supported");
        }
    }

    function showCompletionNotification() {
        if (Notification.permission === "granted") {
            new Notification("Study Session Complete!", {
                body: state.currentMode === 'focus' ? "Time for a break!" : "Break's over! Ready to focus?",
                icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%234a90e2'%3E%3Cpath d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z'/%3E%3C/svg%3E"
            });
        }
    }

    function showMessage(text) {
        const notification = document.createElement('div');
        notification.className = 'notification-message';
        notification.textContent = text;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--color-primary);
            color: white;
            padding: 15px 25px;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    window.addEventListener('DOMContentLoaded', init);

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js').catch(err => {
                console.log('ServiceWorker registration failed: ', err);
            });
        });
    }

    if (Notification.permission === "default") {
        Notification.requestPermission();
    }
})();