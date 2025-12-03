import * as THREE from 'three';
import { BlockTypes } from './blocks.js';

export class TextureManager {
    constructor() {
        this.textures = {};
        this.materials = {};
        this.iconCanvases = {};
    }

    loadTextures() {
        const size = 16;
        
        this.textures[BlockTypes.GRASS] = {
            top: this.createGrassTop(size),
            side: this.createGrassSide(size),
            bottom: this.createDirt(size)
        };
        this.textures[BlockTypes.DIRT] = this.createDirt(size);
        this.textures[BlockTypes.STONE] = this.createStone(size);
        this.textures[BlockTypes.COBBLESTONE] = this.createCobblestone(size);
        this.textures[BlockTypes.WOOD] = {
            top: this.createWoodTop(size),
            side: this.createWoodSide(size),
            bottom: this.createWoodTop(size)
        };
        this.textures[BlockTypes.PLANKS] = this.createPlanks(size);
        this.textures[BlockTypes.LEAVES] = this.createLeaves(size);
        this.textures[BlockTypes.SAND] = this.createSand(size);
        this.textures[BlockTypes.COAL_ORE] = this.createOre(size, '#2d2d2d', 1001);
        this.textures[BlockTypes.IRON_ORE] = this.createOre(size, '#d8af93', 1002);
        this.textures[BlockTypes.GOLD_ORE] = this.createOre(size, '#fcee4b', 1003);
        this.textures[BlockTypes.DIAMOND_ORE] = this.createOre(size, '#5decf5', 1004);
        this.textures[BlockTypes.BEDROCK] = this.createBedrock(size);
        this.textures[BlockTypes.GLASS] = this.createGlass(size);
        this.textures[BlockTypes.BRICK] = this.createBrick(size);
        this.textures[BlockTypes.CRAFTING_TABLE] = {
            top: this.createCraftingTop(size),
            side: this.createCraftingSide(size),
            bottom: this.createPlanks(size)
        };
        this.textures[BlockTypes.TORCH] = this.createTorch(size);
        this.textures[BlockTypes.WATER] = this.createWaterTexture(size);
        this.textures[BlockTypes.COAL] = this.createCoal(size);
        this.textures[BlockTypes.STICK] = this.createStick(size);
        this.textures[BlockTypes.IRON_INGOT] = this.createIngot(size, '#d8d8d8');
        this.textures[BlockTypes.GOLD_INGOT] = this.createIngot(size, '#fcee4b');
        this.textures[BlockTypes.DIAMOND] = this.createDiamond(size);
        
        // Tool textures
        this.textures[BlockTypes.WOODEN_SWORD] = this.createSwordTexture(size, '#8b5a2b');
        this.textures[BlockTypes.STONE_SWORD] = this.createSwordTexture(size, '#888888');
        this.textures[BlockTypes.IRON_SWORD] = this.createSwordTexture(size, '#cccccc');
        this.textures[BlockTypes.DIAMOND_SWORD] = this.createSwordTexture(size, '#5decf5');
        
        this.textures[BlockTypes.WOODEN_PICKAXE] = this.createPickaxeTexture(size, '#8b5a2b');
        this.textures[BlockTypes.STONE_PICKAXE] = this.createPickaxeTexture(size, '#888888');
        this.textures[BlockTypes.IRON_PICKAXE] = this.createPickaxeTexture(size, '#cccccc');
        this.textures[BlockTypes.DIAMOND_PICKAXE] = this.createPickaxeTexture(size, '#5decf5');
        
        this.textures[BlockTypes.WOODEN_AXE] = this.createAxeTexture(size, '#8b5a2b');
        this.textures[BlockTypes.STONE_AXE] = this.createAxeTexture(size, '#888888');
        this.textures[BlockTypes.IRON_AXE] = this.createAxeTexture(size, '#cccccc');
        this.textures[BlockTypes.DIAMOND_AXE] = this.createAxeTexture(size, '#5decf5');
        
        this.textures[BlockTypes.WOODEN_SHOVEL] = this.createShovelTexture(size, '#8b5a2b');
        this.textures[BlockTypes.STONE_SHOVEL] = this.createShovelTexture(size, '#888888');
        this.textures[BlockTypes.IRON_SHOVEL] = this.createShovelTexture(size, '#cccccc');
        this.textures[BlockTypes.DIAMOND_SHOVEL] = this.createShovelTexture(size, '#5decf5');
        
        // Food textures
        this.textures[BlockTypes.RAW_PORK] = this.createMeatTexture(size, '#ff9999', '#cc6666');
        this.textures[BlockTypes.COOKED_PORK] = this.createMeatTexture(size, '#cc8866', '#aa6644');
        this.textures[BlockTypes.RAW_BEEF] = this.createMeatTexture(size, '#cc4444', '#992222');
        this.textures[BlockTypes.COOKED_BEEF] = this.createMeatTexture(size, '#884422', '#662211');
        this.textures[BlockTypes.RAW_CHICKEN] = this.createMeatTexture(size, '#ffccaa', '#ddaa88');
        this.textures[BlockTypes.COOKED_CHICKEN] = this.createMeatTexture(size, '#cc9966', '#aa7744');
        this.textures[BlockTypes.RAW_MUTTON] = this.createMeatTexture(size, '#dd8888', '#bb5555');
        this.textures[BlockTypes.COOKED_MUTTON] = this.createMeatTexture(size, '#996644', '#774422');
        this.textures[BlockTypes.APPLE] = this.createAppleTexture(size);
        this.textures[BlockTypes.BREAD] = this.createBreadTexture(size);
        
        // New block textures
        this.textures[BlockTypes.WOOL] = this.createWoolTexture(size);
        this.textures[BlockTypes.BED] = this.createBedTexture(size);
        this.textures[BlockTypes.CHEST] = this.createChestTexture(size);
        this.textures[BlockTypes.SNOW] = this.createSnowTexture(size);
        this.textures[BlockTypes.ICE] = this.createIceTexture(size);
        this.textures[BlockTypes.CACTUS] = this.createCactusTexture(size);
        this.textures[BlockTypes.DEAD_BUSH] = this.createDeadBushTexture(size);
        this.textures[BlockTypes.TALL_GRASS] = this.createTallGrassTexture(size);
        this.textures[BlockTypes.FLOWER_RED] = this.createFlowerTexture(size, '#ff4444');
        this.textures[BlockTypes.FLOWER_YELLOW] = this.createFlowerTexture(size, '#ffff44');
        this.textures[BlockTypes.MUSHROOM_RED] = this.createMushroomTexture(size, '#ff4444');
        this.textures[BlockTypes.MUSHROOM_BROWN] = this.createMushroomTexture(size, '#8b4513');
        this.textures[BlockTypes.PUMPKIN] = this.createPumpkinTexture(size);
        this.textures[BlockTypes.GRAVEL] = this.createGravelTexture(size);
        this.textures[BlockTypes.CLAY] = this.createClayTexture(size);
        this.textures[BlockTypes.SUGAR_CANE] = this.createSugarCaneTexture(size);
        this.textures[BlockTypes.LEATHER] = this.createLeatherTexture(size);
        this.textures[BlockTypes.FEATHER] = this.createFeatherTexture(size);
        this.textures[BlockTypes.STRING] = this.createStringTexture(size);
    }
    
    createMeatTexture(s, color1, color2) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = color1;
            ctx.fillRect(3, 4, 10, 8);
            ctx.fillStyle = color2;
            ctx.fillRect(4, 5, 3, 3);
            ctx.fillRect(9, 7, 2, 2);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(5, 8, 2, 2);
        });
    }
    
    createAppleTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#ff3333';
            ctx.fillRect(4, 5, 8, 8);
            ctx.fillRect(5, 4, 6, 1);
            ctx.fillRect(5, 13, 6, 1);
            ctx.fillStyle = '#44aa44';
            ctx.fillRect(7, 2, 2, 3);
            ctx.fillStyle = '#ff6666';
            ctx.fillRect(5, 6, 2, 2);
        });
    }
    
    createBreadTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#d4a056';
            ctx.fillRect(2, 6, 12, 6);
            ctx.fillRect(3, 5, 10, 1);
            ctx.fillRect(3, 12, 10, 1);
            ctx.fillStyle = '#c49046';
            ctx.fillRect(3, 10, 10, 2);
            ctx.fillStyle = '#e4b066';
            ctx.fillRect(4, 6, 8, 2);
        });
    }
    
    createWoolTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#eeeeee';
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#dddddd';
            for (let i = 0; i < 8; i++) {
                const x = (i * 3 + this.seededRandom(i * 100) * 2) % s;
                const y = (i * 5 + this.seededRandom(i * 200) * 3) % s;
                ctx.fillRect(x, y, 3, 3);
            }
        });
    }
    
    createBedTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#cc3333';
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(1, 1, 6, 4);
            ctx.fillStyle = '#aa2222';
            ctx.fillRect(0, 12, s, 4);
        });
    }
    
    createChestTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#8b5a2b';
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#6b4423';
            ctx.fillRect(0, 0, s, 2);
            ctx.fillRect(0, 7, s, 2);
            ctx.fillStyle = '#222222';
            ctx.fillRect(6, 4, 4, 3);
            ctx.fillStyle = '#ffcc00';
            ctx.fillRect(7, 5, 2, 1);
        });
    }
    
    createSnowTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#fafafa';
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#e8e8e8';
            for (let i = 0; i < 6; i++) {
                const x = this.seededRandom(i * 50) * s;
                const y = this.seededRandom(i * 60) * s;
                ctx.fillRect(x, y, 2, 2);
            }
        });
    }
    
    createIceTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#99ccff';
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#aaddff';
            ctx.fillRect(2, 2, 4, 4);
            ctx.fillRect(10, 8, 4, 4);
            ctx.fillStyle = '#88bbee';
            ctx.fillRect(8, 3, 3, 3);
        });
    }
    
    createCactusTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#2d8a2d';
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#1d6a1d';
            for (let y = 0; y < s; y += 4) {
                ctx.fillRect(0, y, s, 1);
            }
            ctx.fillStyle = '#3daa3d';
            ctx.fillRect(2, 2, 2, 2);
            ctx.fillRect(10, 6, 2, 2);
            ctx.fillRect(6, 12, 2, 2);
        });
    }
    
    createDeadBushTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.clearRect(0, 0, s, s); // Transparent background
            ctx.fillStyle = '#8b6914';
            ctx.fillRect(7, 8, 2, 8);
            ctx.fillRect(4, 4, 2, 6);
            ctx.fillRect(10, 5, 2, 5);
            ctx.fillRect(2, 6, 2, 4);
            ctx.fillRect(12, 7, 2, 3);
        });
    }
    
    createTallGrassTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.clearRect(0, 0, s, s); // Transparent background
            ctx.fillStyle = '#5d9d3d';
            ctx.fillRect(7, 4, 2, 12);
            ctx.fillRect(4, 6, 2, 10);
            ctx.fillRect(10, 5, 2, 11);
            ctx.fillRect(2, 8, 1, 8);
            ctx.fillRect(13, 7, 1, 9);
        });
    }
    
    createFlowerTexture(s, petalColor) {
        return this.createTexture(s, (ctx, s) => {
            ctx.clearRect(0, 0, s, s); // Transparent background
            ctx.fillStyle = '#3d8d3d';
            ctx.fillRect(7, 8, 2, 8);
            ctx.fillStyle = petalColor;
            ctx.fillRect(6, 4, 4, 4);
            ctx.fillRect(4, 5, 2, 2);
            ctx.fillRect(10, 5, 2, 2);
            ctx.fillStyle = '#ffff00';
            ctx.fillRect(7, 5, 2, 2);
        });
    }
    
    createMushroomTexture(s, capColor) {
        return this.createTexture(s, (ctx, s) => {
            ctx.clearRect(0, 0, s, s); // Transparent background
            ctx.fillStyle = '#e8d8c8';
            ctx.fillRect(6, 8, 4, 8);
            ctx.fillStyle = capColor;
            ctx.fillRect(3, 4, 10, 5);
            ctx.fillRect(5, 3, 6, 1);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(5, 5, 2, 2);
            ctx.fillRect(9, 6, 2, 2);
        });
    }
    
    createPumpkinTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#dd8822';
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#cc7711';
            ctx.fillRect(0, 0, 2, s);
            ctx.fillRect(7, 0, 2, s);
            ctx.fillRect(14, 0, 2, s);
            ctx.fillStyle = '#44aa22';
            ctx.fillRect(6, 0, 4, 3);
        });
    }
    
    createGravelTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#888888';
            ctx.fillRect(0, 0, s, s);
            for (let i = 0; i < 20; i++) {
                const shade = 0.7 + this.seededRandom(i * 77) * 0.4;
                ctx.fillStyle = `rgb(${Math.floor(128 * shade)}, ${Math.floor(128 * shade)}, ${Math.floor(128 * shade)})`;
                const x = this.seededRandom(i * 33) * s;
                const y = this.seededRandom(i * 44) * s;
                ctx.fillRect(x, y, 2 + this.seededRandom(i) * 2, 2 + this.seededRandom(i + 1) * 2);
            }
        });
    }
    
    createClayTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#9999aa';
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#8888aa';
            for (let i = 0; i < 8; i++) {
                const x = this.seededRandom(i * 55) * s;
                const y = this.seededRandom(i * 66) * s;
                ctx.fillRect(x, y, 4, 2);
            }
        });
    }
    
    createSugarCaneTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.clearRect(0, 0, s, s); // Transparent background
            ctx.fillStyle = '#88cc66';
            ctx.fillRect(5, 0, 6, s);
            ctx.fillStyle = '#66aa44';
            ctx.fillRect(5, 0, 6, 2);
            ctx.fillRect(5, 6, 6, 2);
            ctx.fillRect(5, 12, 6, 2);
        });
    }
    
    createLeatherTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(3, 3, 10, 10);
            ctx.fillStyle = '#6b3503';
            ctx.fillRect(4, 4, 3, 3);
            ctx.fillRect(9, 8, 3, 3);
        });
    }
    
    createFeatherTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(7, 2, 2, 12);
            ctx.fillRect(5, 4, 6, 2);
            ctx.fillRect(4, 6, 8, 2);
            ctx.fillRect(5, 8, 6, 2);
            ctx.fillStyle = '#333333';
            ctx.fillRect(7, 2, 2, 2);
        });
    }
    
    createStringTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#dddddd';
            ctx.fillRect(7, 0, 2, s);
            ctx.fillStyle = '#cccccc';
            ctx.fillRect(7, 4, 2, 2);
            ctx.fillRect(7, 10, 2, 2);
        });
    }
    
    createWaterTexture(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#3366aa';
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#4488cc';
            for (let i = 0; i < 10; i++) {
                const x = this.seededRandom(i * 77) * s;
                const y = this.seededRandom(i * 88) * s;
                ctx.fillRect(x, y, 3, 1);
            }
        });
    }
    
    createSwordTexture(s, headColor) {
        return this.createTexture(s, (ctx, s) => {
            // Handle
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(6, 10, 4, 5);
            // Guard
            ctx.fillStyle = '#654321';
            ctx.fillRect(4, 9, 8, 2);
            // Blade
            ctx.fillStyle = headColor;
            ctx.fillRect(7, 1, 2, 9);
            ctx.fillStyle = this.lightenColor(headColor, 1.3);
            ctx.fillRect(7, 1, 1, 8);
        });
    }
    
    createPickaxeTexture(s, headColor) {
        return this.createTexture(s, (ctx, s) => {
            // Handle
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(7, 6, 2, 10);
            // Head
            ctx.fillStyle = headColor;
            ctx.fillRect(2, 2, 12, 3);
            ctx.fillRect(2, 5, 3, 2);
            ctx.fillRect(11, 5, 3, 2);
            ctx.fillStyle = this.lightenColor(headColor, 1.2);
            ctx.fillRect(2, 2, 12, 1);
        });
    }
    
    createAxeTexture(s, headColor) {
        return this.createTexture(s, (ctx, s) => {
            // Handle
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(7, 6, 2, 10);
            // Head
            ctx.fillStyle = headColor;
            ctx.fillRect(3, 2, 6, 5);
            ctx.fillRect(2, 3, 2, 3);
            ctx.fillStyle = this.lightenColor(headColor, 1.2);
            ctx.fillRect(3, 2, 5, 1);
        });
    }
    
    createShovelTexture(s, headColor) {
        return this.createTexture(s, (ctx, s) => {
            // Handle
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(7, 6, 2, 10);
            // Head
            ctx.fillStyle = headColor;
            ctx.fillRect(5, 1, 6, 6);
            ctx.fillRect(6, 0, 4, 1);
            ctx.fillStyle = this.lightenColor(headColor, 1.2);
            ctx.fillRect(5, 1, 5, 1);
        });
    }
    
    createTorch(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#3d2817';
            ctx.fillRect(6, 4, 4, 12);
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(6, 2, 4, 3);
            ctx.fillStyle = '#ffdd44';
            ctx.fillRect(7, 1, 2, 2);
        });
    }
    
    createCoal(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#2d2d2d';
            ctx.fillRect(2, 2, 12, 12);
            ctx.fillStyle = '#1a1a1a';
            ctx.fillRect(4, 4, 8, 8);
            ctx.fillStyle = '#3d3d3d';
            ctx.fillRect(3, 3, 3, 3);
            ctx.fillRect(10, 9, 2, 2);
        });
    }
    
    createStick(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#8b5a2b';
            ctx.fillRect(7, 2, 2, 12);
            ctx.fillStyle = '#6b4423';
            ctx.fillRect(7, 2, 1, 12);
        });
    }
    
    createIngot(s, color) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = color;
            ctx.fillRect(2, 5, 12, 6);
            ctx.fillStyle = this.darkenColor(color, 0.8);
            ctx.fillRect(2, 9, 12, 2);
            ctx.fillStyle = this.lightenColor(color, 1.2);
            ctx.fillRect(2, 5, 12, 2);
        });
    }
    
    createDiamond(s) {
        return this.createTexture(s, (ctx, s) => {
            ctx.fillStyle = '#5decf5';
            ctx.beginPath();
            ctx.moveTo(8, 2);
            ctx.lineTo(14, 7);
            ctx.lineTo(8, 14);
            ctx.lineTo(2, 7);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#8df8ff';
            ctx.fillRect(6, 5, 4, 4);
        });
    }
    
    darkenColor(hex, factor) {
        const r = Math.floor(parseInt(hex.slice(1, 3), 16) * factor);
        const g = Math.floor(parseInt(hex.slice(3, 5), 16) * factor);
        const b = Math.floor(parseInt(hex.slice(5, 7), 16) * factor);
        return `rgb(${r},${g},${b})`;
    }
    
    lightenColor(hex, factor) {
        const r = Math.min(255, Math.floor(parseInt(hex.slice(1, 3), 16) * factor));
        const g = Math.min(255, Math.floor(parseInt(hex.slice(3, 5), 16) * factor));
        const b = Math.min(255, Math.floor(parseInt(hex.slice(5, 7), 16) * factor));
        return `rgb(${r},${g},${b})`;
    }

    createTexture(size, drawFunc) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        drawFunc(ctx, size);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.magFilter = THREE.NearestFilter;
        texture.minFilter = THREE.NearestFilter;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.canvas = canvas;
        return texture;
    }

    // Seeded random for consistent textures
    seededRandom(seed) {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    }

    noise(ctx, s, colors, count = 40, seed = 12345) {
        for (let i = 0; i < count; i++) {
            const r1 = this.seededRandom(seed + i * 3);
            const r2 = this.seededRandom(seed + i * 3 + 1);
            const r3 = this.seededRandom(seed + i * 3 + 2);
            ctx.fillStyle = colors[Math.floor(r3 * colors.length)];
            ctx.fillRect(Math.floor(r1 * s), Math.floor(r2 * s), 1, 1);
        }
    }

    createGrassTop(s) {
        return this.createTexture(s, (ctx, s) => {
            // Minecraft grass green
            ctx.fillStyle = '#8db360';
            ctx.fillRect(0, 0, s, s);
            this.noise(ctx, s, ['#7ba74e', '#9bc46e', '#6b9940', '#a5cf78'], 80, 111);
        });
    }

    createGrassSide(s) {
        return this.createTexture(s, (ctx, size) => {
            // Dirt base
            ctx.fillStyle = '#8b6b4a';
            ctx.fillRect(0, 0, s, s);
            this.noise(ctx, s, ['#7a5c3e', '#9c7a58', '#6b4c32'], 60, 222);
            
            // Grass top layer with overhang
            ctx.fillStyle = '#8db360';
            ctx.fillRect(0, 0, s, 1);
            for (let x = 0; x < s; x++) {
                const h = 1 + Math.floor(this.seededRandom(x * 17) * 3);
                ctx.fillStyle = this.seededRandom(x * 23) > 0.5 ? '#8db360' : '#7ba74e';
                ctx.fillRect(x, 0, 1, h);
            }
        });
    }

    createDirt(s) {
        return this.createTexture(s, (ctx, size) => {
            ctx.fillStyle = '#8b6b4a';
            ctx.fillRect(0, 0, s, s);
            this.noise(ctx, s, ['#7a5c3e', '#9c7a58', '#6b4c32', '#a88968'], 70, 333);
        });
    }

    createStone(s) {
        return this.createTexture(s, (ctx, size) => {
            ctx.fillStyle = '#7d7d7d';
            ctx.fillRect(0, 0, s, s);
            // Stone texture with cracks
            this.noise(ctx, s, ['#6d6d6d', '#8d8d8d', '#5d5d5d', '#9d9d9d'], 90, 444);
            // Add some darker patches
            ctx.fillStyle = '#5a5a5a';
            ctx.fillRect(2, 5, 3, 2);
            ctx.fillRect(10, 2, 2, 3);
            ctx.fillRect(6, 11, 4, 2);
        });
    }

    createCobblestone(s) {
        return this.createTexture(s, (ctx, size) => {
            ctx.fillStyle = '#6a6a6a';
            ctx.fillRect(0, 0, s, s);
            // Draw cobble stones
            const stones = [
                { x: 0, y: 0, w: 6, h: 5, c: '#7a7a7a' },
                { x: 7, y: 0, w: 5, h: 4, c: '#5a5a5a' },
                { x: 12, y: 0, w: 4, h: 6, c: '#8a8a8a' },
                { x: 0, y: 6, w: 4, h: 5, c: '#5a5a5a' },
                { x: 5, y: 5, w: 6, h: 5, c: '#7a7a7a' },
                { x: 12, y: 7, w: 4, h: 4, c: '#6a6a6a' },
                { x: 0, y: 12, w: 5, h: 4, c: '#8a8a8a' },
                { x: 6, y: 11, w: 5, h: 5, c: '#5a5a5a' },
                { x: 12, y: 12, w: 4, h: 4, c: '#7a7a7a' }
            ];
            stones.forEach(st => {
                ctx.fillStyle = st.c;
                ctx.fillRect(st.x, st.y, st.w, st.h);
            });
            this.noise(ctx, s, ['#4a4a4a', '#9a9a9a'], 30, 555);
        });
    }

    createWoodTop(s) {
        return this.createTexture(s, (ctx, size) => {
            // Oak log top - rings
            ctx.fillStyle = '#b5945a';
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#6b5530';
            // Draw rings
            for (let r = 2; r < 7; r += 2) {
                for (let a = 0; a < 360; a += 15) {
                    const x = 8 + Math.cos(a * Math.PI / 180) * r;
                    const y = 8 + Math.sin(a * Math.PI / 180) * r;
                    ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
                }
            }
            // Center
            ctx.fillStyle = '#5a4020';
            ctx.fillRect(7, 7, 2, 2);
        });
    }

    createWoodSide(s) {
        return this.createTexture(s, (ctx, size) => {
            // Oak bark
            ctx.fillStyle = '#6b5530';
            ctx.fillRect(0, 0, s, s);
            // Bark lines
            ctx.fillStyle = '#5a4525';
            ctx.fillRect(1, 0, 1, s);
            ctx.fillRect(4, 0, 2, s);
            ctx.fillRect(8, 0, 1, s);
            ctx.fillRect(11, 0, 2, s);
            ctx.fillRect(14, 0, 1, s);
            // Lighter highlights
            ctx.fillStyle = '#7b6540';
            ctx.fillRect(3, 0, 1, s);
            ctx.fillRect(7, 0, 1, s);
            ctx.fillRect(10, 0, 1, s);
            this.noise(ctx, s, ['#5a4020', '#7b6540'], 25, 666);
        });
    }

    createPlanks(s) {
        return this.createTexture(s, (ctx, size) => {
            ctx.fillStyle = '#b58c4d';
            ctx.fillRect(0, 0, s, s);
            // Plank divisions
            ctx.fillStyle = '#8b6914';
            ctx.fillRect(0, 3, s, 1);
            ctx.fillRect(0, 7, s, 1);
            ctx.fillRect(0, 11, s, 1);
            ctx.fillRect(0, 15, s, 1);
            // Stagger
            ctx.fillRect(8, 0, 1, 4);
            ctx.fillRect(4, 4, 1, 4);
            ctx.fillRect(12, 8, 1, 4);
            ctx.fillRect(8, 12, 1, 4);
            this.noise(ctx, s, ['#c9a05c', '#9b7530'], 30, 777);
        });
    }

    createLeaves(s) {
        return this.createTexture(s, (ctx, size) => {
            ctx.fillStyle = '#59a82f';
            ctx.fillRect(0, 0, s, s);
            this.noise(ctx, s, ['#4a9020', '#6ab83f', '#3a8010', '#7ac84f'], 100, 888);
        });
    }

    createSand(s) {
        return this.createTexture(s, (ctx, size) => {
            ctx.fillStyle = '#dbcfa0';
            ctx.fillRect(0, 0, s, s);
            this.noise(ctx, s, ['#ccc090', '#e8dbb0', '#c4b480', '#f0e5c0'], 80, 999);
        });
    }

    createOre(s, oreColor, seed = 1000) {
        return this.createTexture(s, (ctx, size) => {
            // Stone base
            ctx.fillStyle = '#7d7d7d';
            ctx.fillRect(0, 0, s, s);
            this.noise(ctx, s, ['#6d6d6d', '#8d8d8d'], 50, seed);
            // Ore spots - more natural distribution
            ctx.fillStyle = oreColor;
            const spots = [
                [2, 3, 2, 2], [5, 7, 3, 2], [10, 3, 2, 3],
                [7, 11, 2, 2], [12, 9, 2, 2], [3, 11, 2, 2]
            ];
            spots.forEach(([x, y, w, h]) => ctx.fillRect(x, y, w, h));
        });
    }

    createBedrock(s) {
        return this.createTexture(s, (ctx, size) => {
            ctx.fillStyle = '#555555';
            ctx.fillRect(0, 0, s, s);
            // Chaotic pattern
            const colors = ['#333333', '#666666', '#444444', '#222222', '#555555'];
            for (let i = 0; i < 25; i++) {
                const r = this.seededRandom(i * 7 + 1111);
                ctx.fillStyle = colors[Math.floor(this.seededRandom(i * 11 + 2222) * colors.length)];
                ctx.fillRect(
                    Math.floor(r * s),
                    Math.floor(this.seededRandom(i * 13 + 3333) * s),
                    Math.floor(this.seededRandom(i * 17 + 4444) * 4) + 1,
                    Math.floor(this.seededRandom(i * 19 + 5555) * 4) + 1
                );
            }
        });
    }

    createGlass(s) {
        return this.createTexture(s, (ctx, size) => {
            ctx.fillStyle = 'rgba(180, 210, 255, 0.25)';
            ctx.fillRect(0, 0, s, s);
            // Glass border
            ctx.fillStyle = 'rgba(140, 180, 220, 0.8)';
            ctx.fillRect(0, 0, s, 1);
            ctx.fillRect(0, s-1, s, 1);
            ctx.fillRect(0, 0, 1, s);
            ctx.fillRect(s-1, 0, 1, s);
            // Slight highlight
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(1, 1, 2, 2);
        });
    }

    createBrick(s) {
        return this.createTexture(s, (ctx, size) => {
            // Mortar
            ctx.fillStyle = '#9a9a8a';
            ctx.fillRect(0, 0, s, s);
            // Bricks
            ctx.fillStyle = '#925a4a';
            // Row 1
            ctx.fillRect(0, 0, 7, 3);
            ctx.fillRect(8, 0, 8, 3);
            // Row 2
            ctx.fillRect(0, 4, 3, 3);
            ctx.fillRect(4, 4, 7, 3);
            ctx.fillRect(12, 4, 4, 3);
            // Row 3
            ctx.fillRect(0, 8, 7, 3);
            ctx.fillRect(8, 8, 8, 3);
            // Row 4
            ctx.fillRect(0, 12, 3, 4);
            ctx.fillRect(4, 12, 7, 4);
            ctx.fillRect(12, 12, 4, 4);
            // Brick variation
            this.noise(ctx, s, ['#8a4a3a', '#a06a5a'], 30, 1234);
        });
    }

    createCraftingTop(s) {
        return this.createTexture(s, (ctx, size) => {
            // Planks base
            ctx.fillStyle = '#b58c4d';
            ctx.fillRect(0, 0, s, s);
            // Grid pattern
            ctx.fillStyle = '#8b6914';
            ctx.fillRect(0, 0, s, 1);
            ctx.fillRect(0, s-1, s, 1);
            ctx.fillRect(0, 0, 1, s);
            ctx.fillRect(s-1, 0, 1, s);
            ctx.fillRect(s/2, 0, 1, s);
            ctx.fillRect(0, s/2, s, 1);
            // Darker border
            ctx.fillStyle = '#6b4914';
            ctx.fillRect(0, 0, s, 1);
            ctx.fillRect(0, 0, 1, s);
        });
    }

    createCraftingSide(s) {
        return this.createTexture(s, (ctx, size) => {
            // Planks base
            ctx.fillStyle = '#b58c4d';
            ctx.fillRect(0, 0, s, s);
            this.noise(ctx, s, ['#c9a05c', '#9b7530'], 20, 5678);
            // Tool pattern (saw and hammer)
            ctx.fillStyle = '#6b4914';
            // Saw
            ctx.fillRect(2, 3, 1, 10);
            ctx.fillRect(3, 3, 3, 1);
            ctx.fillRect(3, 5, 2, 1);
            ctx.fillRect(3, 7, 3, 1);
            ctx.fillRect(3, 9, 2, 1);
            ctx.fillRect(3, 11, 3, 1);
            // Hammer
            ctx.fillRect(10, 3, 4, 2);
            ctx.fillRect(11, 5, 2, 8);
        });
    }

    getMaterial(blockType) {
        if (this.materials[blockType]) return this.materials[blockType];

        const tex = this.textures[blockType];
        if (!tex) return new THREE.MeshLambertMaterial({ color: 0x888888 });

        if (tex.top) {
            const mats = [
                new THREE.MeshLambertMaterial({ map: tex.side || tex.top }),
                new THREE.MeshLambertMaterial({ map: tex.side || tex.top }),
                new THREE.MeshLambertMaterial({ map: tex.top }),
                new THREE.MeshLambertMaterial({ map: tex.bottom || tex.top }),
                new THREE.MeshLambertMaterial({ map: tex.side || tex.top }),
                new THREE.MeshLambertMaterial({ map: tex.side || tex.top })
            ];
            this.materials[blockType] = mats;
            return mats;
        }

        const mat = new THREE.MeshLambertMaterial({ map: tex });
        
        // Transparent blocks
        if (blockType === BlockTypes.LEAVES) {
            mat.transparent = true;
            mat.opacity = 0.9;
            mat.alphaTest = 0.1;
        }
        if (blockType === BlockTypes.GLASS) {
            mat.transparent = true;
            mat.opacity = 0.4;
        }
        if (blockType === BlockTypes.WATER) {
            mat.transparent = true;
            mat.opacity = 0.7;
            mat.side = THREE.DoubleSide;
            mat.depthWrite = false;
        }
        if (blockType === BlockTypes.ICE) {
            mat.transparent = true;
            mat.opacity = 0.8;
        }
        
        // Cross-shaped transparent blocks (flowers, grass, etc)
        const crossBlocks = [
            BlockTypes.TALL_GRASS, BlockTypes.FLOWER_RED, BlockTypes.FLOWER_YELLOW,
            BlockTypes.DEAD_BUSH, BlockTypes.MUSHROOM_RED, BlockTypes.MUSHROOM_BROWN,
            BlockTypes.SUGAR_CANE
        ];
        if (crossBlocks.includes(blockType)) {
            mat.transparent = true;
            mat.alphaTest = 0.5;
            mat.side = THREE.DoubleSide;
        }
        
        this.materials[blockType] = mat;
        return mat;
    }
    
    // Check if a block type should render as a cross (X shape) instead of cube
    isCrossBlock(blockType) {
        return [
            BlockTypes.TALL_GRASS, BlockTypes.FLOWER_RED, BlockTypes.FLOWER_YELLOW,
            BlockTypes.DEAD_BUSH, BlockTypes.MUSHROOM_RED, BlockTypes.MUSHROOM_BROWN
        ].includes(blockType);
    }

    getIconCanvas(blockType) {
        if (this.iconCanvases[blockType]) return this.iconCanvases[blockType];
        
        const tex = this.textures[blockType];
        if (!tex) return null;
        
        let sourceCanvas;
        if (tex.top && tex.top.canvas) {
            sourceCanvas = tex.top.canvas;
        } else if (tex.canvas) {
            sourceCanvas = tex.canvas;
        } else {
            return null;
        }
        
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(sourceCanvas, 0, 0, 32, 32);
        
        this.iconCanvases[blockType] = canvas;
        return canvas;
    }
}
