import { store } from './store.js';
import { XPSystem } from './xp-system.js';

export class QuestAgent {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }

    static generateDailyQuests() {
        const state = store.get();
        if (state.quests.active.length >= 3) return;

        const lowestStat = Object.entries(state.stats).sort((a, b) => a[1].value - b[1].value)[0][0];
        const newQuest = {
            id: `q_${Date.now()}`,
            type: 'daily',
            title: `Виклик: ${lowestStat}`,
            desc: `Твій ${lowestStat} потребує уваги. Зароби хоча б 10 XP для ${lowestStat} сьогодні.`,
            rewardXP: 50,
            targetStat: lowestStat,
            progress: 0,
            goal: 10,
            expiresAt: new Date(Date.now() + 86400000).toISOString()
        };

        store.update((s) => {
            s.quests.active.push(newQuest);
        });
    }

    static checkQuests() {
        const state = store.get();
        const now = new Date();
        const validQuests = state.quests.active.filter((q) => new Date(q.expiresAt) > now);

        if (validQuests.length < state.quests.active.length) {
            store.update((s) => {
                s.quests.active = validQuests;
            });
        }

        if (validQuests.length === 0 && state.user.completedOnboarding) {
            this.generateDailyQuests();
        }
    }

    static updateProgress(statName, xpAdded) {
        store.update((s) => {
            s.quests.active.forEach((q) => {
                if (q.targetStat === statName && q.progress < q.goal) {
                    q.progress += xpAdded;
                }
            });
        });
    }

    renderLayout() {
        QuestAgent.checkQuests();
        const quests = store.get().quests.active;

        this.container.innerHTML = `
            <div class="tracker-container">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <h2>Активні квести</h2>
                    <a href="#dashboard" class="btn btn-secondary">← Назад</a>
                </div>

                <div class="activity-list">
                    ${quests
                        .map(
                            (q) => `
                        <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap: 1rem;">
                            <div>
                                <h3>${q.title}</h3>
                                <p style="color:#aaa; font-size:0.9rem; margin-top:0.5rem;">${q.desc}</p>
                                <div style="margin-top:0.5rem; font-size:0.8rem; color:var(--primary-color);">Прогрес: ${Math.min(q.progress, q.goal)} / ${q.goal}</div>
                            </div>
                            <div style="text-align:right;">
                                <div style="color:var(--accent-color); font-weight:bold; margin-bottom:1rem;">Нагорода: +${q.rewardXP} XP</div>
                                ${
                                    q.progress >= q.goal
                                        ? `<button class="btn btn-primary btn-claim" data-id="${q.id}">Отримати</button>`
                                        : '<button class="btn btn-secondary" disabled>В процесі</button>'
                                }
                            </div>
                        </div>
                    `
                        )
                        .join('')}
                    ${quests.length === 0 ? '<p>Немає активних квестів.</p>' : ''}
                </div>
            </div>
        `;

        this.bindEvents();
    }

    bindEvents() {
        this.container.querySelectorAll('.btn-claim').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                this.claimReward(e.currentTarget.dataset.id);
            });
        });
    }

    claimReward(id) {
        const state = store.get();
        const quest = state.quests.active.find((q) => q.id === id);
        if (!quest) return;

        store.update((s) => {
            s.quests.active = s.quests.active.filter((q) => q.id !== id);
            s.quests.completed.push(quest);
        });

        XPSystem.addXP(quest.targetStat, quest.rewardXP);
        this.renderLayout();
    }
}
