import { store } from './store.js';

export class XPSystem {
    static calculateLevel(xp) {
        let level = 1;
        while (this.xpForLevel(level + 1) <= xp) level += 1;
        return level;
    }

    static xpForLevel(level) {
        return Math.floor(100 * Math.pow(level - 1, 1.5));
    }

    static addXP(statName, amount) {
        let leveledUp = false;

        store.update((s) => {
            const today = new Date().toISOString().split('T')[0];
            if (s.streaks.lastActivity !== today) {
                if (s.streaks.lastActivity) {
                    const lastDate = new Date(s.streaks.lastActivity);
                    const currentDate = new Date(today);
                    const diffDays = Math.ceil(Math.abs(currentDate - lastDate) / (1000 * 60 * 60 * 24));
                    s.streaks.current = diffDays === 1 ? s.streaks.current + 1 : 1;
                } else {
                    s.streaks.current = 1;
                }
                s.streaks.lastActivity = today;
                s.streaks.best = Math.max(s.streaks.best, s.streaks.current);
            }

            const bonusMultiplier = 1 + Math.min(Math.floor(s.streaks.current / 7) * 0.1, 0.5);
            const finalAmount = Math.floor(amount * bonusMultiplier);

            if (s.stats[statName]) {
                s.stats[statName].xp += finalAmount;
                s.stats[statName].value = Math.floor(s.stats[statName].xp / 100);
            }

            const oldLevel = s.level;
            s.totalXP += finalAmount;
            s.level = this.calculateLevel(s.totalXP);

            if (s.level > oldLevel) {
                leveledUp = true;
                setTimeout(() => alert(`🎉 Рівень підвищено! Тепер ти рівень ${s.level}.`), 300);
            }
        });

        return leveledUp;
    }
}
