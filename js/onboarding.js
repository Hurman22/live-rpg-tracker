import { store } from './store.js';

export class OnboardingAgent {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.currentStep = 0;

        this.questions = [
            {
                id: 'name',
                text: "Вітаю, мандрівнику. Я зберігач прогресу. Як тебе звати?",
                type: 'input',
                placeholder: "Введи своє ім'я...",
                process: (val) => {
                    store.update((s) => {
                        s.user.name = val;
                    });
                }
            },
            {
                id: 'hobby',
                text: 'Які хобі тебе надихають?',
                type: 'options',
                options: [
                    { label: 'Малювання / Арт', stat: 'DEX', val: 5 },
                    { label: 'Програмування', stat: 'INT', val: 5 },
                    { label: 'Музика', stat: 'CHA', val: 5 },
                    { label: 'Письмо', stat: 'WIS', val: 5 }
                ],
                process: (opt) => this.addStatXP(opt.stat, opt.val)
            },
            {
                id: 'books',
                text: 'Які книги ти читаєш найчастіше?',
                type: 'options',
                options: [
                    { label: 'Фентезі / Фантастика', stat: 'INT', val: 5 },
                    { label: 'Наукова література', stat: 'INT', val: 8 },
                    { label: 'Психологія', stat: 'WIS', val: 6 },
                    { label: 'Саморозвиток', stat: 'WIS', val: 5 }
                ],
                process: (opt) => this.addStatXP(opt.stat, opt.val)
            },
            {
                id: 'sports',
                text: 'Як ти тренуєшся?',
                type: 'options',
                options: [
                    { label: 'Тренажерний зал', stat: 'STR', val: 8 },
                    { label: 'Біг / Кардіо', stat: 'VIT', val: 7 },
                    { label: 'Йога / Гімнастика', stat: 'DEX', val: 6 },
                    { label: 'Поки не тренуюсь', stat: 'VIT', val: 0 }
                ],
                process: (opt) => this.addStatXP(opt.stat, opt.val)
            },
            {
                id: 'superpower',
                text: 'Яку суперсилу ти б обрав?',
                type: 'options',
                options: [
                    { label: 'Незламна сила', stat: 'STR', val: 10 },
                    { label: 'Геніальний розум', stat: 'INT', val: 10 },
                    { label: 'Харизма', stat: 'CHA', val: 10 },
                    { label: 'Невичерпна енергія', stat: 'VIT', val: 10 }
                ],
                process: (opt) => this.addStatXP(opt.stat, opt.val)
            },
            {
                id: 'finish',
                text: 'Чудово. Початкові характеристики збережено. Переходимо до створення аватара?',
                type: 'options',
                options: [{ label: 'Так, вперед', action: 'finish' }],
                process: () => {}
            }
        ];
    }

    addStatXP(statName, value) {
        store.update((s) => {
            if (s.stats[statName]) {
                s.stats[statName].xp += value;
                s.stats[statName].value = Math.floor(s.stats[statName].xp / 100);
            }
        });
    }

    renderLayout() {
        this.container.innerHTML = `
            <div class="chat-history" id="chat-history"></div>
            <div class="chat-controls" id="chat-controls"></div>
        `;
        this.historyContainer = document.getElementById('chat-history');
        this.controlsContainer = document.getElementById('chat-controls');
        this.askQuestion();
    }

    async askQuestion() {
        this.controlsContainer.innerHTML = '';
        const q = this.questions[this.currentStep];
        await this.showTypingIndicator();
        this.appendMessage('ai', q.text, true);

        setTimeout(() => {
            this.renderControls(q);
        }, q.text.length * 20 + 250);
    }

    async showTypingIndicator() {
        const html = `
            <div class="message">
                <div class="avatar-icon">🧙</div>
                <div class="bubble">
                    <div class="typing-indicator"><span></span><span></span><span></span></div>
                </div>
            </div>
        `;
        this.historyContainer.insertAdjacentHTML('beforeend', html);
        this.scrollToBottom();
        return new Promise((resolve) => setTimeout(resolve, 600));
    }

    removeTypingIndicator() {
        const indicators = this.historyContainer.querySelectorAll('.typing-indicator');
        indicators.forEach((ind) => ind.closest('.message').remove());
    }

    appendMessage(sender, text, typewriter = false) {
        this.removeTypingIndicator();
        const avatar = sender === 'ai' ? '🧙' : '👤';
        const msgId = `msg-${Date.now()}`;

        this.historyContainer.insertAdjacentHTML(
            'beforeend',
            `
            <div class="message ${sender}">
                <div class="avatar-icon">${avatar}</div>
                <div class="bubble"><span id="${msgId}" ${typewriter ? 'class="typewriter-text"' : ''}></span></div>
            </div>
            `
        );

        const textElement = document.getElementById(msgId);
        if (typewriter) {
            this.typeText(textElement, text);
        } else {
            textElement.textContent = text;
            this.scrollToBottom();
        }
    }

    typeText(element, text, index = 0) {
        if (index < text.length) {
            element.textContent += text.charAt(index);
            this.scrollToBottom();
            setTimeout(() => this.typeText(element, text, index + 1), 24);
        }
    }

    renderControls(q) {
        if (q.type === 'input') {
            this.controlsContainer.innerHTML = `
                <div style="display: flex; gap: 1rem;">
                    <input type="text" id="onboard-input" class="input-rpg" placeholder="${q.placeholder}" autocomplete="off">
                    <button id="onboard-submit" class="btn btn-primary">Відправити</button>
                </div>
            `;

            const input = document.getElementById('onboard-input');
            const submit = document.getElementById('onboard-submit');

            const handleSubmit = () => {
                const val = input.value.trim();
                if (!val) return;
                this.appendMessage('user', val);
                q.process(val);
                this.nextStep();
            };

            submit.addEventListener('click', handleSubmit);
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') handleSubmit();
            });
            input.focus();
            return;
        }

        this.controlsContainer.innerHTML = '<div class="options-grid"></div>';
        const grid = this.controlsContainer.querySelector('.options-grid');

        q.options.forEach((opt) => {
            const btn = document.createElement('button');
            btn.className = 'btn btn-secondary';
            btn.textContent = opt.label;
            btn.addEventListener('click', () => {
                this.appendMessage('user', opt.label);
                q.process(opt);
                if (opt.action === 'finish') {
                    window.location.hash = 'avatar';
                } else {
                    this.nextStep();
                }
            });
            grid.appendChild(btn);
        });

        this.scrollToBottom();
    }

    nextStep() {
        this.currentStep += 1;
        if (this.currentStep < this.questions.length) {
            this.askQuestion();
        }
    }

    scrollToBottom() {
        this.historyContainer.scrollTop = this.historyContainer.scrollHeight;
    }
}
