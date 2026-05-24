import { store } from './store.js';
import { Router } from './router.js';
import { OnboardingAgent } from './onboarding.js';
import { AvatarEditor } from './avatar-editor.js';
import { Dashboard } from './dashboard.js';
import { Tracker } from './tracker.js';
import { QuestAgent } from './quests.js';
import { Achievements } from './achievements.js';

const welcomeTemplate = () => `
    <div class="welcome-screen text-center" style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%;">
        <h1 class="text-primary" style="font-size: 3rem; text-shadow: 0 0 20px var(--primary-color);">RPG Life Tracker</h1>
        <p style="margin-bottom: 2rem; font-size: 1.2rem;">Перетвори своє життя на епічну пригоду</p>
        <button id="start-btn" class="btn btn-primary">Почати гру</button>
    </div>
`;

const onboardingTemplate = () => `<div id="onboarding-container" style="height: 80vh; max-height: 800px; width: 100%;"></div>`;
const avatarTemplate = () => `<div id="avatar-editor-container"></div>`;
const dashboardTemplate = () => `<div id="dashboard-container"></div>`;
const trackerTemplate = () => `<div id="tracker-container"></div>`;
const questsTemplate = () => `<div id="quests-container"></div>`;
const profileTemplate = () => `<div id="profile-container"></div>`;

const routes = {
    welcome: {
        template: welcomeTemplate,
        guard: () => (store.get().user.completedOnboarding ? 'dashboard' : null),
        init: () => {
            document.getElementById('start-btn').addEventListener('click', () => {
                window.location.hash = 'onboarding';
            });
        }
    },
    onboarding: {
        template: onboardingTemplate,
        guard: () => (store.get().user.completedOnboarding ? 'dashboard' : null),
        init: () => {
            const agent = new OnboardingAgent('onboarding-container');
            agent.renderLayout();
        }
    },
    avatar: {
        template: avatarTemplate,
        guard: () => (store.get().user.completedOnboarding ? 'dashboard' : null),
        init: () => {
            const editor = new AvatarEditor('avatar-editor-container');
            editor.renderLayout();
        }
    },
    dashboard: {
        template: dashboardTemplate,
        guard: () => (!store.get().user.completedOnboarding ? 'welcome' : null),
        init: () => {
            const dashboard = new Dashboard('dashboard-container');
            dashboard.renderLayout();
        }
    },
    tracker: {
        template: trackerTemplate,
        guard: () => (!store.get().user.completedOnboarding ? 'welcome' : null),
        init: () => {
            const tracker = new Tracker('tracker-container');
            tracker.renderLayout();
        }
    },
    quests: {
        template: questsTemplate,
        guard: () => (!store.get().user.completedOnboarding ? 'welcome' : null),
        init: () => {
            const quests = new QuestAgent('quests-container');
            quests.renderLayout();
        }
    },
    profile: {
        template: profileTemplate,
        guard: () => (!store.get().user.completedOnboarding ? 'welcome' : null),
        init: () => {
            const achievements = new Achievements('profile-container');
            achievements.renderLayout();
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    window.appRouter = new Router(routes);
});
