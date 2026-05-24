import { store } from './store.js';

export const BADGES = [
    { id: 'bookworm', title: 'Книжковий черв’як', desc: 'Прочитай 5 книг', icon: '📚' },
    { id: 'streak30', title: 'Стрік-машина', desc: '30 днів поспіль', icon: '🔥' },
    { id: 'iron_warrior', title: 'Залізний воїн', desc: '5 тренувань', icon: '🏋️' },
    { id: 'level10', title: 'Level 10', desc: 'Досягни 10 рівня', icon: '⭐' }
];

export class Achievements {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
    }

    static checkAchievements() {
        store.update((s) => {
            if (s.activities.books.length >= 5 && !s.badges.includes('bookworm')) {
                s.badges.push('bookworm');
                alert('🏆 Отримано досягнення: Книжковий черв’як!');
            }
            if (s.streaks.current >= 30 && !s.badges.includes('streak30')) {
                s.badges.push('streak30');
                alert('🏆 Отримано досягнення: Стрік-машина!');
            }
            if (s.activities.sports.length >= 5 && !s.badges.includes('iron_warrior')) {
                s.badges.push('iron_warrior');
                alert('🏆 Отримано досягнення: Залізний воїн!');
            }
            if (s.level >= 10 && !s.badges.includes('level10')) {
                s.badges.push('level10');
                alert('🏆 Отримано досягнення: Level 10!');
            }
        });
    }

    renderLayout() {
        Achievements.checkAchievements();
        const unlocked = store.get().badges;

        this.container.innerHTML = `
            <div class="tracker-container">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                    <h2>Досягнення</h2>
                    <a href="#dashboard" class="btn btn-secondary">← Назад</a>
                </div>

                <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1.5rem;">
                    ${BADGES.map((b) => {
                        const isUnlocked = unlocked.includes(b.id);
                        return `
                            <div class="card" style="text-align:center; opacity: ${isUnlocked ? '1' : '0.5'}; filter: ${isUnlocked ? 'none' : 'grayscale(1)'}">
                                <div style="font-size: 3rem; margin-bottom: 1rem;">${b.icon}</div>
                                <h3>${b.title}</h3>
                                <p style="font-size: 0.8rem; color: #aaa;">${b.desc}</p>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
}
