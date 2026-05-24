export class Store {
    constructor(key = 'rpg_life_tracker_data') {
        this.key = key;
        this.listeners = new Set();
        this.data = this.loadData();
    }

    loadData() {
        const stored = localStorage.getItem(this.key);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error("Error parsing stored data", e);
            }
        }
        return this.getDefaultData();
    }

    getDefaultData() {
        return {
            user: { name: '', createdAt: new Date().toISOString(), completedOnboarding: false },
            avatar: { body: 1, hair: 1, eyes: 1, outfit: 1, accessories: [], aura: null, level: 1 },
            stats: {
                STR: { value: 0, xp: 0 },
                INT: { value: 0, xp: 0 },
                WIS: { value: 0, xp: 0 },
                CHA: { value: 0, xp: 0 },
                DEX: { value: 0, xp: 0 },
                VIT: { value: 0, xp: 0 },
            },
            level: 1,
            totalXP: 0,
            activities: { books: [], sports: [], tasks: [], achievements: [], hobbies: [] },
            quests: { active: [], completed: [] },
            streaks: { current: 0, best: 0, lastActivity: null },
            badges: [],
            weeklyReport: null,
            onboardingData: {}
        };
    }

    get() {
        return this.data;
    }

    set(newData) {
        this.data = newData;
        this.save();
    }

    update(updater) {
        updater(this.data);
        this.save();
    }

    save() {
        localStorage.setItem(this.key, JSON.stringify(this.data));
        this.notify();
    }

    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener); // unsubscribe function
    }

    notify() {
        for (let listener of this.listeners) {
            listener(this.data);
        }
    }
}

export const store = new Store();
