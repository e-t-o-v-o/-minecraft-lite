import * as THREE from 'three';
import { getBreakTime, ToolTypes } from './blocks.js';

export class BlockBreakingSystem {
    constructor(scene) {
        this.scene = scene;
        this.currentBlock = null;
        this.breakProgress = 0;
        this.breakOverlay = null;
        this.crackTextures = [];
        this.lastStage = -1;
        
        this.createCrackTextures();
        this.createBreakOverlay();
    }
    
    createCrackTextures() {
        // Create 10 stages of clean, subtle destroy textures
        const size = 16;
        
        for (let stage = 0; stage < 10; stage++) {
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            
            // Clear canvas
            ctx.clearRect(0, 0, size, size);
            
            // Progressive darkening overlay - subtle and clean
            const progress = (stage + 1) / 10;
            
            // Draw a subtle grid-based crack pattern (Minecraft style)
            ctx.fillStyle = '#000000';
            
            // Each stage adds more "broken" pixels in a grid pattern
            const pixelSize = 2;
            const gridSize = size / pixelSize;
            
            // Consistent seeded random
            const rand = (x, y) => {
                const n = Math.sin(x * 12.9898 + y * 78.233 + stage * 0.5) * 43758.5453;
                return n - Math.floor(n);
            };
            
            // Calculate how many pixels should be darkened at this stage
            const threshold = 0.95 - progress * 0.7;
            
            for (let gx = 0; gx < gridSize; gx++) {
                for (let gy = 0; gy < gridSize; gy++) {
                    const r = rand(gx, gy);
                    
                    // Edge pixels and random interior pixels based on stage
                    const isEdge = gx === 0 || gy === 0 || gx === gridSize - 1 || gy === gridSize - 1;
                    const edgeBonus = isEdge ? 0.15 : 0;
                    
                    if (r > threshold - edgeBonus) {
                        // Vary opacity for depth
                        const opacity = 0.3 + progress * 0.5 + rand(gx + 100, gy) * 0.2;
                        ctx.globalAlpha = Math.min(opacity, 0.85);
                        ctx.fillRect(gx * pixelSize, gy * pixelSize, pixelSize, pixelSize);
                    }
                }
            }
            
            ctx.globalAlpha = 1;
            
            const texture = new THREE.CanvasTexture(canvas);
            texture.magFilter = THREE.NearestFilter;
            texture.minFilter = THREE.NearestFilter;
            this.crackTextures.push(texture);
        }
    }

    createBreakOverlay() {
        // Slightly larger than block to prevent z-fighting
        const geometry = new THREE.BoxGeometry(1.002, 1.002, 1.002);
        const material = new THREE.MeshBasicMaterial({
            map: this.crackTextures[0],
            transparent: true,
            opacity: 1.0,
            depthWrite: false,
            side: THREE.FrontSide,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1
        });
        
        this.breakOverlay = new THREE.Mesh(geometry, material);
        this.breakOverlay.visible = false;
        this.breakOverlay.renderOrder = 100;
        this.scene.add(this.breakOverlay);
    }

    startBreaking(x, y, z, blockType, breakTime = null) {
        const key = `${x},${y},${z}`;
        
        // Calculate break time if not provided
        const newBreakTime = breakTime !== null ? breakTime : getBreakTime(blockType, ToolTypes.HAND);
        
        if (this.currentBlock !== key || this.breakTime !== newBreakTime) {
            // New block or tool changed, reset progress
            this.currentBlock = key;
            this.breakProgress = 0;
            this.blockType = blockType;
            this.breakTime = newBreakTime;
            this.lastStage = -1;
            
            // Position overlay
            this.breakOverlay.position.set(x + 0.5, y + 0.5, z + 0.5);
            this.breakOverlay.visible = true;
        }
    }

    updateBreaking(delta) {
        if (!this.currentBlock || this.breakTime === Infinity) {
            return { broken: false, progress: 0 };
        }
        
        this.breakProgress += delta;
        
        const progress = Math.min(this.breakProgress / this.breakTime, 1);
        
        // Update crack texture only when stage changes (optimization)
        const stage = Math.min(Math.floor(progress * 10), 9);
        if (stage !== this.lastStage) {
            this.breakOverlay.material.map = this.crackTextures[stage];
            this.breakOverlay.material.needsUpdate = true;
            this.lastStage = stage;
        }
        
        if (progress >= 1) {
            // Block broken!
            const [x, y, z] = this.currentBlock.split(',').map(Number);
            this.stopBreaking();
            return { broken: true, x, y, z, blockType: this.blockType };
        }
        
        return { broken: false, progress };
    }

    stopBreaking() {
        this.currentBlock = null;
        this.breakProgress = 0;
        this.lastStage = -1;
        this.breakOverlay.visible = false;
    }

    isBreaking() {
        return this.currentBlock !== null;
    }

    getProgress() {
        if (!this.currentBlock || this.breakTime === Infinity) return 0;
        return Math.min(this.breakProgress / this.breakTime, 1);
    }
}
