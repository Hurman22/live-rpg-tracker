export class Router {
    constructor(routes, rootElementId = 'router-view') {
        this.routes = routes;
        this.rootElement = document.getElementById(rootElementId);
        
        window.addEventListener('hashchange', () => this.handleRoute());
        // Initialize
        setTimeout(() => this.handleRoute(), 0);
    }

    navigate(hash) {
        window.location.hash = hash;
    }

    async handleRoute() {
        let hash = window.location.hash.slice(1) || 'welcome';
        
        // Navigation Guard
        const route = this.routes[hash];
        if (!route) {
            this.navigate('welcome');
            return;
        }

        if (route.guard) {
            const redirect = route.guard();
            if (redirect) {
                this.navigate(redirect);
                return;
            }
        }

        // Render
        this.rootElement.classList.remove('animate-fade-in');
        
        // Brief timeout to re-trigger animation
        setTimeout(async () => {
            this.rootElement.innerHTML = await route.template();
            if (route.init) {
                route.init();
            }
            this.rootElement.classList.add('animate-fade-in');
        }, 10);
    }
}
