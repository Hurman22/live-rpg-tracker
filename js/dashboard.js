import { store } from './store.js';
import { AvatarRenderer } from './avatar-renderer.js';
import { XPSystem } from './xp-system.js';

export class Dashboard {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.renderer = new AvatarRenderer();
        this.unsubscribe = null;
    }

    renderLayout() {
        const state = store.get();
        const nextLevelXP = XPSystem.xpForLevel(state.level + 1);
        const currentLevelXP = XPSystem.xpForLevel(state.level);
        const progressPercent = ((state.totalXP - currentLevelXP) / Math.max(1, nextLevelXP - currentLevelXP)) * 100;

        this.container.innerHTML = `
            <div class="dashboard-grid">
                <div class="card avatar-panel">
                    <canvas id="dash-avatar-canvas" class="avatar-display"></canvas>
                    <div class="level-badge">LEVEL ${state.level}</div>
                    <h2 class="text-primary">${state.user.name || 'Hero'}</h2>

                    <div class="streak-counter">
                        <span>🔥</span>
                        <span>${state.streaks.current} днів стріку</span>
                    </div>

                    <div style="width: 100%; margin-top: 1rem;">
                        <div style="display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 0.2rem;">
                            <span>XP</span>
                            <span>${state.totalXP} / ${nextLevelXP}</span>
                        </div>
                        <div class="xp-bar-container">
                            <div class="xp-bar-fill" style="width: ${Math.min(Math.max(progressPercent, 0), 100)}%"></div>
                        </div>
                    </div>

                    <div class="avatar-quests">
                        <h3>Quest for ${new Date().getFullYear()}</h3>
                        ${this.renderYearGoalsCompact()}
                    </div>

                    <div class="avatar-quests">
                        <h3>Активні квести</h3>
                        ${this.renderSidebarQuests(state)}
                    </div>
                </div>

                <div class="dashboard-main">
                    <div class="card character-sheet">
                        <div class="bento-header" style="margin-bottom: 1rem;">
                            <span>Character Sheet</span>
                        </div>
                        <div class="sheet-grid">
                            <div class="sheet-block">
                                <h4>Профіль</h4>
                                <div class="sheet-row"><span>Name</span><strong>${state.user.name || 'Hero'}</strong></div>
                                <div class="sheet-row"><span>Class</span><strong>${this.getClassByStats(state.stats)}</strong></div>
                                <div class="sheet-row"><span>Current status</span><strong>${this.getCurrentStatus(state)}</strong></div>
                            </div>
                            <div class="sheet-block">
                                <h4>Strengths</h4>
                                <p>${this.listTopStats(state.stats)}</p>
                            </div>
                            <div class="sheet-block">
                                <h4>Weaknesses</h4>
                                <p>${this.listWeakStats(state.stats)}</p>
                            </div>
                            <div class="sheet-block">
                                <h4>Habits</h4>
                                <p>${this.getHabitsSummary(state)}</p>
                            </div>
                            <div class="sheet-block">
                                <h4>Credo</h4>
                                <p>Вперед, до зірок.</p>
                            </div>
                            <div class="sheet-block">
                                <h4>Pet</h4>
                                <p>Брауні, великий морський свин</p>
                            </div>
                            <div class="sheet-block sheet-wide">
                                <h4>Description</h4>
                                <p>${this.getDescription(state)}</p>
                            </div>
                        </div>
                    </div>

                    <div class="card">
                        <div class="bento-header" style="margin-bottom: 1.5rem;">
                            <span>Характеристики</span>
                        </div>
                        <div class="stats-grid">
                            ${this.renderStat('STR', 'Сила', state.stats.STR)}
                            ${this.renderStat('INT', 'Інтелект', state.stats.INT)}
                            ${this.renderStat('WIS', 'Мудрість', state.stats.WIS)}
                            ${this.renderStat('CHA', 'Харизма', state.stats.CHA)}
                            ${this.renderStat('DEX', 'Спритність', state.stats.DEX)}
                            ${this.renderStat('VIT', 'Витривалість', state.stats.VIT)}
                        </div>
                    </div>

                    <div class="nav-actions nav-actions-bottom">
                        <a href="#tracker" class="nav-btn">📝 Журнал</a>
                        <a href="#quests" class="nav-btn">📜 Квести</a>
                        <a href="#profile" class="nav-btn">🏆 Досягнення</a>
                    </div>

                    <div class="card" style="border-color: var(--secondary-color);">
                        <div class="bento-header" style="color: var(--secondary-color);">
                            <span>Повідомлення від AI</span>
                        </div>
                        <div style="display: flex; gap: 1rem; margin-top: 1rem; align-items: center;">
                            <div style="font-size: 2rem;">🧙</div>
                            <p style="font-style: italic; color: #ccc;">${this.getAIMessage(state)}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.renderAvatar();

        if (this.unsubscribe) this.unsubscribe();
        this.unsubscribe = store.subscribe(() => {
            if (window.location.hash === '#dashboard') this.renderLayout();
        });
    }

    renderStat(key, label, statData) {
        const progress = statData.xp % 100;
        return `
            <div class="stat-item">
                <div class="stat-header">
                    <span>${label} [${key}]</span>
                    <span class="stat-val">LVL ${statData.value}</span>
                </div>
                <div class="stat-bar-container">
                    <div class="stat-bar-fill stat-${key.toLowerCase()}" style="width: ${progress}%"></div>
                </div>
            </div>
        `;
    }

    getAIMessage(state) {
        if (state.level === 1 && state.totalXP === 0) return 'Твоя пригода починається. Додай першу активність у журналі.';
        if (state.streaks.current > 3) return `Крутий темп. У тебе вже ${state.streaks.current} днів стріку.`;
        return 'З поверненням, герою. Який квест виконуємо сьогодні?';
    }

    getClassByStats(stats) {
        const sorted = Object.entries(stats).sort((a, b) => b[1].value - a[1].value);
        const top = sorted[0][0];
        const map = {
            STR: 'Warrior',
            INT: 'Scholar',
            WIS: 'Strategist',
            CHA: 'Leader',
            DEX: 'Ranger',
            VIT: 'Guardian'
        };
        return map[top] || 'Adventurer';
    }

    getCurrentStatus(state) {
        if (state.streaks.current >= 7) return 'On fire';
        if (state.totalXP > 0) return 'In progress';
        return 'New adventurer';
    }

    listTopStats(stats) {
        const labels = { STR: 'Strength', INT: 'Intelligence', WIS: 'Wisdom', CHA: 'Charisma', DEX: 'Focus', VIT: 'Discipline' };
        return Object.entries(stats)
            .sort((a, b) => b[1].value - a[1].value)
            .slice(0, 3)
            .map(([key]) => labels[key])
            .join(', ');
    }

    listWeakStats(stats) {
        const labels = { STR: 'Strength', INT: 'Intelligence', WIS: 'Wisdom', CHA: 'Charisma', DEX: 'Focus', VIT: 'Discipline' };
        return Object.entries(stats)
            .sort((a, b) => a[1].value - b[1].value)
            .slice(0, 2)
            .map(([key]) => labels[key])
            .join(', ');
    }

    getHabitsSummary(state) {
        const books = state.activities.books.length;
        const sports = state.activities.sports.length;
        if (books === 0 && sports === 0) return 'Поки формується набір звичок.';
        return `Книги: ${books}, Тренування: ${sports}.`;
    }

    renderGoalsTable() {
        const goals = [
            { title: 'Master’s diploma', stars: 1 },
            { title: 'National auditor exam', stars: 5 },
            { title: 'ACCA FR exam', stars: 5 },
            { title: 'English C1', stars: 4 },
            { title: 'Investment income > S&P500', stars: 5 }
        ];
        return goals
            .map((goal) => `<div class="sheet-quest-row"><span>${goal.title}</span><span>${'★'.repeat(goal.stars)}</span></div>`)
            .join('');
    }

    renderYearGoalsCompact() {
        const goals = [
            { title: 'Master’s diploma', stars: 1 },
            { title: 'National auditor exam', stars: 5 },
            { title: 'ACCA FR exam', stars: 5 },
            { title: 'English C1', stars: 4 },
            { title: 'Investment income > S&P500', stars: 5 }
        ];
        return goals
            .map(
                (goal) => `
                    <div class="avatar-year-goal">
                        <span>${goal.title}</span>
                        <span>${'★'.repeat(goal.stars)}</span>
                    </div>
                `
            )
            .join('');
    }

    getDescription(state) {
        const name = state.user.name || 'Герой';
        return `${name} будує системний шлях розвитку через знання, дисципліну та щоденні дії. Кожна активність у трекері конвертується в реальний прогрес персонажа.`;
    }

    renderSidebarQuests(state) {
        const quests = state.quests.active.slice(0, 3);
        if (quests.length === 0) {
            return '<p class="avatar-quests-empty">Поки немає активних квестів.</p>';
        }

        return quests
            .map((q) => {
                const progress = Math.min(100, Math.floor((q.progress / q.goal) * 100));
                return `
                    <div class="avatar-quest-item">
                        <div class="avatar-quest-title">${q.title}</div>
                        <div class="avatar-quest-meta">${Math.min(q.progress, q.goal)} / ${q.goal} XP</div>
                        <div class="avatar-quest-bar">
                            <div class="avatar-quest-fill" style="width:${progress}%"></div>
                        </div>
                    </div>
                `;
            })
            .join('');
    }

    renderAvatar() {
        const canvas = document.getElementById('dash-avatar-canvas');
        if (!canvas) return;
        const state = store.get();
        this.renderer.render(canvas, state.avatar, state.stats);
    }

    destroy() {
        if (this.unsubscribe) this.unsubscribe();
    }
}
