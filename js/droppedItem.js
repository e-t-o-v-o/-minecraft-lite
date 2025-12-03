import * as THREE from 'three';
import { BlockTypes } from './blocks.js';

export class DroppedItemManager {
    constructor(scene, textureManager) {
        this.scene = scene;
        this.textureManager = textureManager;
        this.items = [];
        this.itemGeometry = new THREE.BoxGeometry(0.25, 0.25, 0.25);
    }

    spawnItem(x, y, z, blockType, count = 1) {
        // Don't spawn air or invalid items
        if (blockType === BlockTypes.AIR || blockType === undefined || blockType === null) {
            return null;
        }
        
        const material = this.textureManager.getMaterial(blockType);
        
        // Create small cube representing the dropped item
        const mesh = new THREE.Mesh(this.itemGeometry, material);
        
        // Spawn slightly above the broken block position with random offset
        mesh.position.set(
            x + 0.5 + (Math.random() - 0.5) * 0.3,
            y + 0.5,
            z + 0.5 + (Math.random() - 0.5) * 0.3
        );
        
        // Random initial velocity (pop up effect)
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            3 + Math.random() * 2,
            (Math.random() - 0.5) * 2
        );
        
        const item = {
            mesh,
            velocity,
            blockType,
            count,
            age: 0,
            bobOffset: Math.random() * Math.PI * 2,
            onGround: false,
            canPickup: false // Brief delay before pickup
        };
        
        mesh.castShadow = true;
        this.scene.add(mesh);
        this.items.push(item);
        
        return item;
    }

    update(delta, playerPos, world, onPickup) {
        const gravity = -15;
        const pickupRadius = 2.0;
        const magnetRadius = 3.0;
        const magnetStrength = 10;
        
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            item.age += delta;
            
            // Enable pickup after very short delay
            if (item.age > 0.3) {
                item.canPickup = true;
            }
            
            // Despawn after 5 minutes
            if (item.age > 300) {
                this.scene.remove(item.mesh);
                this.items.splice(i, 1);
                continue;
            }
            
            // Rotation
            item.mesh.rotation.y += delta * 2;
            
            // Calculate distance to player
            const playerFeetY = playerPos.y - 1.62;
            const dx = playerPos.x - item.mesh.position.x;
            const dy = playerFeetY - item.mesh.position.y;
            const dz = playerPos.z - item.mesh.position.z;
            const distHorizontal = Math.sqrt(dx * dx + dz * dz);
            const dist3D = Math.sqrt(dx * dx + dy * dy + dz * dz);
            
            // Pickup check FIRST - before any physics
            if (item.canPickup && dist3D < pickupRadius) {
                const success = onPickup(item.blockType, item.count);
                if (success) {
                    this.scene.remove(item.mesh);
                    this.items.splice(i, 1);
                    continue;
                }
            }
            
            // Magnet effect - pull towards player
            if (item.canPickup && dist3D < magnetRadius) {
                const pullStrength = (1 - dist3D / magnetRadius) * magnetStrength;
                const dirX = dx / Math.max(dist3D, 0.1);
                const dirY = dy / Math.max(dist3D, 0.1);
                const dirZ = dz / Math.max(dist3D, 0.1);
                
                item.mesh.position.x += dirX * pullStrength * delta;
                item.mesh.position.y += dirY * pullStrength * delta;
                item.mesh.position.z += dirZ * pullStrength * delta;
                item.onGround = false;
                continue; // Skip physics when being pulled
            }
            
            // Always apply gravity and physics
            item.velocity.y += gravity * delta;
            item.velocity.y = Math.max(item.velocity.y, -20);
            
            // Apply velocity
            item.mesh.position.x += item.velocity.x * delta;
            item.mesh.position.y += item.velocity.y * delta;
            item.mesh.position.z += item.velocity.z * delta;
            
            // Friction
            item.velocity.x *= 0.95;
            item.velocity.z *= 0.95;
            
            // Ground collision - find the ground below
            const ix = Math.floor(item.mesh.position.x);
            const iz = Math.floor(item.mesh.position.z);
            let groundY = 1; // Minimum ground
            
            for (let checkY = Math.floor(item.mesh.position.y); checkY >= 0; checkY--) {
                if (world.getBlock(ix, checkY, iz) !== 0) {
                    groundY = checkY + 1;
                    break;
                }
            }
            
            // Stop at ground
            const itemBottom = item.mesh.position.y - 0.125;
            if (itemBottom <= groundY) {
                item.mesh.position.y = groundY + 0.125;
                item.velocity.y = 0;
                item.velocity.x *= 0.8;
                item.velocity.z *= 0.8;
            }
            
            // Bobbing animation
            item.mesh.position.y += Math.sin(item.age * 4 + item.bobOffset) * 0.02;
        }
    }

    clear() {
        this.items.forEach(item => this.scene.remove(item.mesh));
        this.items = [];
    }
}
