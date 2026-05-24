import { store } from './store.js';

export class ProgressAgent {
    static generateReport() {
        const state = store.get();
        const totalActivities = state.activities.books.length + state.activities.sports.length;

        let msg = '';
        if (totalActivities > 5) {
            msg = 'Ти був надзвичайно продуктивним цього тижня. Так тримати!';
        } else if (totalActivities > 0) {
            msg = 'Гарний старт. Продовжуй додавати активності, щоб прокачувати героя.';
        } else {
            msg = 'Цього тижня активностей не було. Час повернутися у пригоду.';
        }

        store.update((s) => {
            s.weeklyReport = msg;
        });
    }
}
