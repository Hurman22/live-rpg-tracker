import { store } from './store.js';
import { XPSystem } from './xp-system.js';
import { Particles } from './particles.js';
import { QuestAgent } from './quests.js';

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

export class Tracker {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }

    renderLayout() {
        this.container.innerHTML = `
            <div class="tracker-container">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <h2>Журнал активності</h2>
                    <a href="#dashboard" class="btn btn-secondary">← Назад</a>
                </div>

                <div class="tabs-nav">
                    <button class="tab-btn active" data-tab="books">📚 Книги (INT)</button>
                    <button class="tab-btn" data-tab="sports">🏃 Спорт (STR/VIT)</button>
                    <button class="tab-btn" data-tab="tasks">✅ Задачі (WIS)</button>
                    <button class="tab-btn" data-tab="hobbies">🎯 Хобі (DEX)</button>
                </div>

                <div class="tabs-content">
                    <div class="tab-content active" id="tab-books">
                        <div class="activity-form">
                            <h3>Додати прочитане</h3>
                            <div class="form-group">
                                <label>Назва книги</label>
                                <input type="text" id="book-title" class="input-rpg" placeholder="Наприклад: Дюна">
                            </div>
                            <div class="form-group">
                                <label>Кількість сторінок</label>
                                <input type="number" id="book-pages" class="input-rpg" placeholder="0">
                            </div>
                            <button id="btn-add-book" class="btn btn-primary">Зберегти (+INT XP)</button>
                        </div>
                        <div class="activity-list" id="list-books"></div>
                    </div>

                    <div class="tab-content" id="tab-sports">
                        <div class="activity-form">
                            <h3>Додати тренування</h3>
                            <div class="form-group">
                                <label>Тип тренування</label>
                                <input type="text" id="sport-type" class="input-rpg" placeholder="Біг, тренажерний зал...">
                            </div>
                            <div class="form-group">
                                <label>Тривалість (хвилин)</label>
                                <input type="number" id="sport-duration" class="input-rpg" placeholder="0">
                            </div>
                            <button id="btn-add-sport" class="btn btn-primary">Зберегти (+STR/VIT XP)</button>
                        </div>
                        <div class="activity-list" id="list-sports"></div>
                    </div>

                    <div class="tab-content" id="tab-tasks">
                        <div class="glass-panel text-center" style="padding:2rem;">В розробці...</div>
                    </div>
                    <div class="tab-content" id="tab-hobbies">
                        <div class="glass-panel text-center" style="padding:2rem;">В розробці...</div>
                    </div>
                </div>
            </div>
        `;

        this.bindEvents();
        this.renderLists();
    }

    bindEvents() {
        const tabs = this.container.querySelectorAll('.tab-btn');
        tabs.forEach((tab) => {
            tab.addEventListener('click', (e) => {
                tabs.forEach((t) => t.classList.remove('active'));
                this.container.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
                e.currentTarget.classList.add('active');
                document.getElementById(`tab-${e.currentTarget.dataset.tab}`).classList.add('active');
            });
        });

        document.getElementById('btn-add-book').addEventListener('click', (e) => {
            const title = document.getElementById('book-title').value.trim();
            const pages = parseInt(document.getElementById('book-pages').value, 10);
            if (!title || !Number.isFinite(pages) || pages <= 0) return;

            const xp = Math.floor(pages / 10) + 5;
            XPSystem.addXP('INT', xp);
            QuestAgent.updateProgress('INT', xp);
            Particles.spawnXP(e.clientX, e.clientY, xp);

            store.update((s) => {
                s.activities.books.push({ title, pages, date: new Date().toISOString(), xp });
            });

            document.getElementById('book-title').value = '';
            document.getElementById('book-pages').value = '';
            this.renderLists();
        });

        document.getElementById('btn-add-sport').addEventListener('click', (e) => {
            const type = document.getElementById('sport-type').value.trim();
            const duration = parseInt(document.getElementById('sport-duration').value, 10);
            if (!type || !Number.isFinite(duration) || duration <= 0) return;

            const totalXp = Math.floor(duration * 0.5);
            const strXp = Math.floor(totalXp / 2);
            const vitXp = Math.ceil(totalXp / 2);

            XPSystem.addXP('STR', strXp);
            XPSystem.addXP('VIT', vitXp);
            QuestAgent.updateProgress('STR', strXp);
            QuestAgent.updateProgress('VIT', vitXp);
            Particles.spawnXP(e.clientX, e.clientY, totalXp);

            store.update((s) => {
                s.activities.sports.push({ type, duration, date: new Date().toISOString(), xp: totalXp });
            });

            document.getElementById('sport-type').value = '';
            document.getElementById('sport-duration').value = '';
            this.renderLists();
        });
    }

    renderLists() {
        const data = store.get().activities;

        const booksHtml = data.books
            .slice()
            .reverse()
            .map(
                (b) => `
            <div class="activity-item">
                <div class="activity-details">
                    <h4>${escapeHtml(b.title)}</h4>
                    <span class="activity-meta">Прочитано ${b.pages} стор. • ${new Date(b.date).toLocaleDateString('uk-UA')}</span>
                </div>
                <div class="xp-reward">+${b.xp} INT XP</div>
            </div>
        `
            )
            .join('');

        document.getElementById('list-books').innerHTML = booksHtml || '<p>Поки що порожньо.</p>';

        const sportsHtml = data.sports
            .slice()
            .reverse()
            .map(
                (s) => `
            <div class="activity-item">
                <div class="activity-details">
                    <h4>${escapeHtml(s.type)}</h4>
                    <span class="activity-meta">Тривалість: ${s.duration} хв. • ${new Date(s.date).toLocaleDateString('uk-UA')}</span>
                </div>
                <div class="xp-reward">+${s.xp} XP</div>
            </div>
        `
            )
            .join('');

        document.getElementById('list-sports').innerHTML = sportsHtml || '<p>Поки що порожньо.</p>';
    }
}
