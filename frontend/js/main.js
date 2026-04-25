document.addEventListener('DOMContentLoaded', () => {
    
    // Countdown Timer Logic
    const countdown = () => {
        const electionDate = new Date('November 5, 2024 07:00:00').getTime();
        const now = new Date().getTime();
        const gap = electionDate - now;

        const second = 1000;
        const minute = second * 60;
        const hour = minute * 60;
        const day = hour * 24;

        const d = Math.floor(gap / day);
        const h = Math.floor((gap % day) / hour);
        const m = Math.floor((gap % hour) / minute);

        const daysEl = document.getElementById('days');
        const hoursEl = document.getElementById('hours');
        const minutesEl = document.getElementById('minutes');

        if (daysEl) daysEl.innerText = d > 0 ? d : 0;
        if (hoursEl) hoursEl.innerText = h > 0 ? h : 0;
        if (minutesEl) minutesEl.innerText = m > 0 ? m : 0;
    };

    setInterval(countdown, 1000);
    countdown();

    // Header Scroll Effect
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.padding = '10px 0';
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = '0 10px 30px rgba(0,0,0,0.1)';
        } else {
            header.style.padding = '20px 0';
            header.style.background = 'rgba(255, 255, 255, 0.8)';
            header.style.boxShadow = 'none';
        }
    });

    // Eligibility Checker Logic
    const eligibilityForm = document.getElementById('eligibility-form');
    const resultBox = document.getElementById('eligibility-result');

    if (eligibilityForm) {
        eligibilityForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const age = parseInt(document.getElementById('age').value);
            const isCitizen = document.querySelector('input[name="citizenship"]:checked').value;

            resultBox.classList.remove('hidden');
            resultBox.style.display = 'block';

            if (age >= 18 && isCitizen === 'yes') {
                resultBox.textContent = '✅ Great news! You are eligible to vote. Check the Voting Journey below for next steps.';
                resultBox.style.background = '#d1fae5';
                resultBox.style.color = '#065f46';
                resultBox.style.border = '1px solid #34d399';
            } else {
                let reason = [];
                if (age < 18) reason.push('you must be at least 18 years old');
                if (isCitizen === 'no') reason.push('you must be a citizen');
                
                resultBox.textContent = `❌ Sorry, you are not eligible to vote because ${reason.join(' and ')}.`;
                resultBox.style.background = '#fee2e2';
                resultBox.style.color = '#991b1b';
                resultBox.style.border = '1px solid #f87171';
            }
        });
    }

    // AI Chat Assistant Logic
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatHistoryEl = document.getElementById('chat-history');
    let chatHistory = [];

    function addMessage(content, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}`;
        messageDiv.style.display = 'flex';
        messageDiv.style.marginBottom = '15px';
        messageDiv.style.justifyContent = sender === 'user' ? 'flex-end' : 'flex-start';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.style.padding = '1rem 1.5rem';
        contentDiv.style.borderRadius = '18px';
        contentDiv.style.maxWidth = '80%';
        contentDiv.style.background = sender === 'user' ? 'var(--primary-gradient)' : '#f1f5f9';
        contentDiv.style.color = sender === 'user' ? 'white' : 'var(--text-main)';
        contentDiv.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
        
        if (sender === 'bot') {
            contentDiv.innerHTML = marked.parse(content);
        } else {
            contentDiv.textContent = content;
        }
        
        messageDiv.appendChild(contentDiv);
        chatHistoryEl.appendChild(messageDiv);
        
        chatHistoryEl.scrollTop = chatHistoryEl.scrollHeight;
    }

    if (chatForm) {
        chatForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const message = chatInput.value.trim();
            if (!message) return;

            addMessage(message, 'user');
            chatInput.value = '';
            
            const loadingDiv = document.createElement('div');
            loadingDiv.className = 'chat-message bot';
            loadingDiv.style.display = 'flex';
            loadingDiv.style.marginBottom = '15px';
            loadingDiv.innerHTML = '<div class="message-content" style="background: #f1f5f9; padding: 1rem 1.5rem; border-radius: 18px;">VoteGuide AI is thinking...</div>';
            chatHistoryEl.appendChild(loadingDiv);
            chatHistoryEl.scrollTop = chatHistoryEl.scrollHeight;

            try {
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ 
                        message: message,
                        history: chatHistory
                    })
                });

                const data = await response.json();
                loadingDiv.remove();
                
                if (response.ok) {
                    addMessage(data.response, 'bot');
                    // Add to history
                    chatHistory.push({ role: 'user', content: message });
                    chatHistory.push({ role: 'bot', content: data.response });
                } else {
                    addMessage('Sorry, I encountered an error. Please try again later.', 'bot');
                }
                
            } catch (error) {
                loadingDiv.remove();
                addMessage('Network error. Please check your connection.', 'bot');
            }
        });
    }
});
