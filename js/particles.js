export class Particles {
    static spawnXP(x, y, amount) {
        const el = document.createElement('div');
        el.className = 'xp-particle';
        el.innerText = `+${amount} XP`;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        
        document.body.appendChild(el);
        
        // Simple CSS animation via inject
        if(!document.getElementById('particle-styles')) {
            const style = document.createElement('style');
            style.id = 'particle-styles';
            style.innerHTML = `
                .xp-particle {
                    position: fixed;
                    color: var(--accent-color);
                    font-family: var(--font-rpg);
                    font-size: 1rem;
                    pointer-events: none;
                    z-index: 9999;
                    animation: floatUp 1s ease-out forwards;
                    text-shadow: 0 0 10px var(--accent-color);
                }
                @keyframes floatUp {
                    0% { transform: translateY(0) scale(1); opacity: 1; }
                    100% { transform: translateY(-50px) scale(1.5); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }

        setTimeout(() => el.remove(), 1000);
    }
}
