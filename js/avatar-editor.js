import { store } from './store.js';
import { AvatarRenderer } from './avatar-renderer.js';

export class AvatarEditor {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.renderer = new AvatarRenderer();

        const currentState = store.get().avatar;
        this.state = {
            body: currentState.body || 1,
            hair: currentState.hair || 1,
            eyes: currentState.eyes || 1,
            outfit: currentState.outfit || 1
        };
    }

    renderLayout() {
        this.container.innerHTML = `
            <div class="avatar-editor">
                <div class="avatar-preview-container">
                    <canvas id="avatar-canvas" class="avatar-canvas"></canvas>
                    <div style="margin-top: 2rem;">
                        <button id="btn-save-avatar" class="btn btn-primary">Зберегти та продовжити</button>
                    </div>
                </div>
                <div class="avatar-controls">
                    <div class="control-group">
                        <h3>Статура</h3>
                        <div class="options-row" id="opts-body">
                            <button class="option-btn" data-val="1">1</button>
                            <button class="option-btn" data-val="2">2</button>
                            <button class="option-btn" data-val="3">3</button>
                        </div>
                    </div>
                    <div class="control-group">
                        <h3>Зачіска</h3>
                        <div class="options-row" id="opts-hair">
                            <button class="option-btn" data-val="1">1</button>
                            <button class="option-btn" data-val="2">2</button>
                            <button class="option-btn" data-val="3">3</button>
                        </div>
                    </div>
                    <div class="control-group">
                        <h3>Очі</h3>
                        <div class="options-row" id="opts-eyes">
                            <button class="option-btn" data-val="1">1</button>
                            <button class="option-btn" data-val="2">2</button>
                            <button class="option-btn" data-val="3">3</button>
                        </div>
                    </div>
                    <div class="control-group">
                        <h3>Одяг</h3>
                        <div class="options-row" id="opts-outfit">
                            <button class="option-btn" data-val="1">1</button>
                            <button class="option-btn" data-val="2">2</button>
                            <button class="option-btn" data-val="3">3</button>
                        </div>
                    </div>
                    <div class="control-group" style="margin-top: auto;">
                        <button id="btn-random-avatar" class="btn btn-secondary" style="width: 100%;">Випадковий герой</button>
                    </div>
                </div>
            </div>
        `;

        this.canvas = document.getElementById('avatar-canvas');
        this.bindEvents();
        this.updatePreview();
        this.updateActiveButtons();
    }

    bindEvents() {
        ['body', 'hair', 'eyes', 'outfit'].forEach((cat) => {
            const group = document.getElementById(`opts-${cat}`);
            group.addEventListener('click', (e) => {
                if (!e.target.classList.contains('option-btn')) return;
                this.state[cat] = parseInt(e.target.dataset.val, 10);
                this.updatePreview();
                this.updateActiveButtons();
            });
        });

        document.getElementById('btn-random-avatar').addEventListener('click', () => {
            this.state.body = Math.floor(Math.random() * 3) + 1;
            this.state.hair = Math.floor(Math.random() * 3) + 1;
            this.state.eyes = Math.floor(Math.random() * 3) + 1;
            this.state.outfit = Math.floor(Math.random() * 3) + 1;
            this.updatePreview();
            this.updateActiveButtons();

            this.canvas.style.transform = 'scale(1.1) rotate(5deg)';
            setTimeout(() => {
                this.canvas.style.transform = 'scale(1) rotate(0)';
            }, 200);
        });

        document.getElementById('btn-save-avatar').addEventListener('click', () => {
            store.update((s) => {
                s.avatar.body = this.state.body;
                s.avatar.hair = this.state.hair;
                s.avatar.eyes = this.state.eyes;
                s.avatar.outfit = this.state.outfit;
                s.user.completedOnboarding = true;
            });
            window.location.hash = 'dashboard';
        });
    }

    updateActiveButtons() {
        ['body', 'hair', 'eyes', 'outfit'].forEach((cat) => {
            const btns = document.getElementById(`opts-${cat}`).querySelectorAll('.option-btn');
            btns.forEach((btn) => {
                btn.classList.toggle('active', parseInt(btn.dataset.val, 10) === this.state[cat]);
            });
        });
    }

    updatePreview() {
        this.renderer.render(this.canvas, this.state, store.get().stats);
    }
}
