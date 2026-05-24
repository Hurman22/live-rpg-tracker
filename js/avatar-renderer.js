export class AvatarRenderer {
    constructor() {
        this.size = 32;
        this.scale = 8; // Rendered size will be 256x256 (32 * 8)
    }

    render(canvas, avatarData, statsData = null) {
        const ctx = canvas.getContext('2d');
        canvas.width = this.size * this.scale;
        canvas.height = this.size * this.scale;
        
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw background/aura if stats are provided
        if (statsData) {
            this.drawAura(ctx, avatarData.level, statsData);
        }

        // Base Body
        this.drawBody(ctx, avatarData.body);
        
        // Eyes
        this.drawEyes(ctx, avatarData.eyes);
        
        // Hair
        this.drawHair(ctx, avatarData.hair);
        
        // Outfit
        this.drawOutfit(ctx, avatarData.outfit, statsData);

        // Effects based on stats
        if (statsData) {
            this.drawStatEffects(ctx, statsData);
        }
    }

    drawPixel(ctx, x, y, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x * this.scale, y * this.scale, this.scale, this.scale);
    }

    drawRect(ctx, x, y, w, h, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x * this.scale, y * this.scale, w * this.scale, h * this.scale);
    }

    drawAura(ctx, level, stats) {
        if (level >= 5) {
            const auraColor = level >= 10 ? 'rgba(255, 215, 0, 0.3)' : 'rgba(0, 240, 255, 0.2)';
            ctx.fillStyle = auraColor;
            ctx.beginPath();
            ctx.arc(16 * this.scale, 16 * this.scale, 14 * this.scale, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawBody(ctx, bodyType) {
        const skinColor = '#ffdbac';
        // Head
        this.drawRect(ctx, 12, 8, 8, 8, skinColor);
        // Neck
        this.drawRect(ctx, 15, 16, 2, 2, skinColor);
        // Torso
        const torsoWidth = bodyType === 1 ? 8 : (bodyType === 2 ? 10 : 12);
        const torsoX = 16 - (torsoWidth / 2);
        this.drawRect(ctx, torsoX, 18, torsoWidth, 10, skinColor);
        // Arms
        this.drawRect(ctx, torsoX - 2, 18, 2, 10, skinColor);
        this.drawRect(ctx, torsoX + torsoWidth, 18, 2, 10, skinColor);
        // Legs
        this.drawRect(ctx, 13, 28, 2, 4, skinColor);
        this.drawRect(ctx, 17, 28, 2, 4, skinColor);
    }

    drawEyes(ctx, eyeType) {
        const eyeColor = eyeType === 1 ? '#000' : (eyeType === 2 ? '#00f' : '#0f0');
        this.drawRect(ctx, 13, 11, 2, 2, eyeColor);
        this.drawRect(ctx, 17, 11, 2, 2, eyeColor);
    }

    drawHair(ctx, hairType) {
        const hairColor = '#8b4513';
        if (hairType === 1) { // Short
            this.drawRect(ctx, 11, 7, 10, 2, hairColor);
            this.drawRect(ctx, 11, 8, 2, 3, hairColor);
            this.drawRect(ctx, 19, 8, 2, 3, hairColor);
        } else if (hairType === 2) { // Long
            this.drawRect(ctx, 11, 7, 10, 3, hairColor);
            this.drawRect(ctx, 11, 10, 2, 8, hairColor);
            this.drawRect(ctx, 19, 10, 2, 8, hairColor);
        } else if (hairType === 3) { // Spiky
            this.drawRect(ctx, 12, 6, 2, 2, hairColor);
            this.drawRect(ctx, 15, 5, 2, 3, hairColor);
            this.drawRect(ctx, 18, 6, 2, 2, hairColor);
            this.drawRect(ctx, 11, 8, 10, 2, hairColor);
        }
    }

    drawOutfit(ctx, outfitType, stats) {
        const torsoWidth = 10;
        const torsoX = 16 - (torsoWidth / 2);
        
        let color = '#555'; // Basic tunic
        if (stats) {
            // Evolve outfit based on highest stat if level > 1
            const highestStat = Object.entries(stats).sort((a,b) => b[1].value - a[1].value)[0];
            if (highestStat[1].value >= 15) {
                switch(highestStat[0]) {
                    case 'STR': color = '#ff4757'; break; // Red Armor
                    case 'INT': color = '#1e90ff'; break; // Blue Robe
                    case 'WIS': color = '#9b59b6'; break; // Purple Mantle
                    case 'CHA': color = '#ffd32a'; break; // Gold Suit
                    case 'DEX': color = '#2ed573'; break; // Green Tunic
                    case 'VIT': color = '#ff6b81'; break; // Pink Vest
                }
            }
        }

        if (outfitType === 1) {
            this.drawRect(ctx, torsoX, 18, torsoWidth, 10, color); // Shirt
            this.drawRect(ctx, 13, 28, 6, 2, '#333'); // Pants
        } else if (outfitType === 2) {
            this.drawRect(ctx, torsoX, 18, torsoWidth, 12, color); // Robe
        } else if (outfitType === 3) {
            this.drawRect(ctx, torsoX, 18, torsoWidth, 8, color); // Armor
            this.drawRect(ctx, torsoX-1, 18, 2, 4, '#aaa'); // Pauldrons
            this.drawRect(ctx, torsoX+torsoWidth-1, 18, 2, 4, '#aaa');
        }
    }

    drawStatEffects(ctx, stats) {
        // Draw little icons or effects based on stats > 15
        if (stats.INT.value >= 15) {
            // Draw book in hand
            this.drawRect(ctx, 22, 20, 4, 5, '#8b4513');
            this.drawRect(ctx, 23, 21, 2, 3, '#fff');
        }
        if (stats.STR.value >= 15) {
            // Draw sword
            this.drawRect(ctx, 7, 18, 2, 8, '#aaa');
            this.drawRect(ctx, 6, 22, 4, 1, '#b8860b');
        }
        if (stats.WIS.value >= 15) {
            // Draw halo
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(16 * this.scale, 6 * this.scale, 6 * this.scale, 2 * this.scale, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
}
