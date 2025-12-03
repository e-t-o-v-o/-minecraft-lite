import * as THREE from 'three';
import { BlockTypes } from './blocks.js';

export class AnimalManager {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.animals = [];
        this.maxAnimals = 20;
        this.spawnCooldown = 0;
        this.spawnInterval = 10; // Seconds between spawn attempts
    }
    
    createAnimal(type, x, y, z) {
        const group = new THREE.Group();
        
        // Animal colors and properties
        const animalProps = {
            pig: { bodyColor: 0xf0a0a0, headColor: 0xf0a0a0, drops: [{ type: BlockTypes.RAW_PORK, count: 2 }], health: 10 },
            cow: { bodyColor: 0x443322, headColor: 0x443322, drops: [{ type: BlockTypes.RAW_BEEF, count: 2 }, { type: BlockTypes.LEATHER, count: 1 }], health: 10 },
            sheep: { bodyColor: 0xeeeeee, headColor: 0xcccccc, drops: [{ type: BlockTypes.RAW_MUTTON, count: 2 }, { type: BlockTypes.WOOL, count: 1 }], health: 8 },
            chicken: { bodyColor: 0xffffff, headColor: 0xff0000, drops: [{ type: BlockTypes.RAW_CHICKEN, count: 1 }, { type: BlockTypes.FEATHER, count: 2 }], health: 4 }
        };
        
        const props = animalProps[type];
        const bodyMat = new THREE.MeshLambertMaterial({ color: props.bodyColor });
        const headMat = new THREE.MeshLambertMaterial({ color: props.headColor });
        const hurtMat = new THREE.MeshLambertMaterial({ color: 0xff0000 });
        
        let body, head, legFL, legFR, legBL, legBR;
        
        if (type === 'chicken') {
            // Chicken - smaller body
            body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.5), bodyMat);
            body.position.y = 0.4;
            group.add(body);
            
            head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, 0.25), bodyMat);
            head.position.set(0, 0.7, 0.2);
            group.add(head);
            
            // Beak
            const beak = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.15), new THREE.MeshLambertMaterial({ color: 0xffaa00 }));
            beak.position.set(0, 0.65, 0.35);
            group.add(beak);
            
            // Wattle
            const wattle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.05), headMat);
            wattle.position.set(0, 0.55, 0.3);
            group.add(wattle);
            
            // Legs
            const legMat = new THREE.MeshLambertMaterial({ color: 0xffaa00 });
            legFL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.05), legMat);
            legFL.position.set(0.1, 0.1, 0.1);
            group.add(legFL);
            
            legFR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.05), legMat);
            legFR.position.set(-0.1, 0.1, 0.1);
            group.add(legFR);
        } else if (type === 'sheep') {
            // Sheep - fluffy body
            body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 1.0), bodyMat);
            body.position.y = 0.6;
            group.add(body);
            
            head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.5), new THREE.MeshLambertMaterial({ color: 0x888888 }));
            head.position.set(0, 0.7, 0.6);
            group.add(head);
            
            // Legs
            const legMat = new THREE.MeshLambertMaterial({ color: 0x888888 });
            legFL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.4, 0.15), legMat);
            legFL.position.set(0.25, 0.2, 0.3);
            group.add(legFL);
            
            legFR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.4, 0.15), legMat);
            legFR.position.set(-0.25, 0.2, 0.3);
            group.add(legFR);
            
            legBL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.4, 0.15), legMat);
            legBL.position.set(0.25, 0.2, -0.3);
            group.add(legBL);
            
            legBR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.4, 0.15), legMat);
            legBR.position.set(-0.25, 0.2, -0.3);
            group.add(legBR);
        } else if (type === 'cow') {
            // Cow - larger body
            body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.8, 1.2), bodyMat);
            body.position.y = 0.7;
            group.add(body);
            
            head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.4), bodyMat);
            head.position.set(0, 0.9, 0.7);
            group.add(head);
            
            // Horns
            const hornMat = new THREE.MeshLambertMaterial({ color: 0xccccaa });
            const hornL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.15, 0.08), hornMat);
            hornL.position.set(0.2, 1.15, 0.7);
            group.add(hornL);
            
            const hornR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.15, 0.08), hornMat);
            hornR.position.set(-0.2, 1.15, 0.7);
            group.add(hornR);
            
            // Legs
            legFL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.2), bodyMat);
            legFL.position.set(0.3, 0.25, 0.4);
            group.add(legFL);
            
            legFR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.2), bodyMat);
            legFR.position.set(-0.3, 0.25, 0.4);
            group.add(legFR);
            
            legBL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.2), bodyMat);
            legBL.position.set(0.3, 0.25, -0.4);
            group.add(legBL);
            
            legBR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.2), bodyMat);
            legBR.position.set(-0.3, 0.25, -0.4);
            group.add(legBR);
        } else {
            // Pig
            body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.9), bodyMat);
            body.position.y = 0.5;
            group.add(body);
            
            head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.4), bodyMat);
            head.position.set(0, 0.6, 0.55);
            group.add(head);
            
            // Snout
            const snout = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, 0.15), new THREE.MeshLambertMaterial({ color: 0xffaaaa }));
            snout.position.set(0, 0.5, 0.8);
            group.add(snout);
            
            // Legs
            legFL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.15), bodyMat);
            legFL.position.set(0.2, 0.15, 0.3);
            group.add(legFL);
            
            legFR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.15), bodyMat);
            legFR.position.set(-0.2, 0.15, 0.3);
            group.add(legFR);
            
            legBL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.15), bodyMat);
            legBL.position.set(0.2, 0.15, -0.3);
            group.add(legBL);
            
            legBR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.3, 0.15), bodyMat);
            legBR.position.set(-0.2, 0.15, -0.3);
            group.add(legBR);
        }
        
        group.position.set(x, y, z);
        this.scene.add(group);
        
        // Store all meshes for hurt flash
        const allMeshes = [];
        const originalMaterials = [];
        group.traverse(child => {
            if (child.isMesh) {
                allMeshes.push(child);
                originalMaterials.push(child.material);
            }
        });
        
        const animal = {
            mesh: group,
            type,
            health: props.health,
            maxHealth: props.health,
            drops: props.drops,
            speed: type === 'chicken' ? 2.5 : 1.5,
            walkCycle: Math.random() * Math.PI * 2,
            direction: Math.random() * Math.PI * 2,
            moveTimer: 0,
            idleTimer: Math.random() * 5,
            velocity: new THREE.Vector3(),
            hurtTime: 0,
            allMeshes,
            originalMaterials,
            hurtMat,
            legFL,
            legFR,
            legBL,
            legBR
        };
        
        this.animals.push(animal);
        return animal;
    }
    
    update(delta, playerPos) {
        this.spawnCooldown -= delta;
        
        // Try to spawn animals
        if (this.animals.length < this.maxAnimals && this.spawnCooldown <= 0) {
            this.spawnCooldown = this.spawnInterval;
            this.trySpawnAnimal(playerPos);
        }
        
        // Update each animal
        for (let i = this.animals.length - 1; i >= 0; i--) {
            const animal = this.animals[i];
            
            // Update hurt flash
            if (animal.hurtTime > 0) {
                animal.hurtTime -= delta;
                if (animal.hurtTime <= 0) {
                    animal.allMeshes.forEach((mesh, idx) => {
                        mesh.material = animal.originalMaterials[idx];
                    });
                }
            }
            
            // Apply knockback
            if (animal.velocity.length() > 0.1) {
                animal.mesh.position.x += animal.velocity.x * delta;
                animal.mesh.position.z += animal.velocity.z * delta;
                animal.velocity.multiplyScalar(0.9);
            }
            
            // AI behavior
            animal.idleTimer -= delta;
            
            if (animal.idleTimer <= 0) {
                // Change direction randomly
                animal.direction = Math.random() * Math.PI * 2;
                animal.moveTimer = 2 + Math.random() * 3;
                animal.idleTimer = 5 + Math.random() * 10;
            }
            
            if (animal.moveTimer > 0) {
                animal.moveTimer -= delta;
                
                // Move in direction
                const moveX = Math.sin(animal.direction) * animal.speed * delta;
                const moveZ = Math.cos(animal.direction) * animal.speed * delta;
                
                const newX = animal.mesh.position.x + moveX;
                const newZ = animal.mesh.position.z + moveZ;
                const groundY = this.findGround(newX, animal.mesh.position.y + 2, newZ);
                
                if (groundY !== null && Math.abs(groundY - animal.mesh.position.y) <= 1.2) {
                    animal.mesh.position.x = newX;
                    animal.mesh.position.z = newZ;
                    animal.mesh.position.y = groundY;
                    animal.mesh.rotation.y = animal.direction;
                    
                    // Walking animation
                    animal.walkCycle += delta * 8;
                    const legSwing = Math.sin(animal.walkCycle) * 0.4;
                    if (animal.legFL) animal.legFL.rotation.x = legSwing;
                    if (animal.legFR) animal.legFR.rotation.x = -legSwing;
                    if (animal.legBL) animal.legBL.rotation.x = -legSwing;
                    if (animal.legBR) animal.legBR.rotation.x = legSwing;
                } else {
                    // Hit obstacle, change direction
                    animal.direction = Math.random() * Math.PI * 2;
                }
            } else {
                // Reset leg positions when idle
                if (animal.legFL) animal.legFL.rotation.x = 0;
                if (animal.legFR) animal.legFR.rotation.x = 0;
                if (animal.legBL) animal.legBL.rotation.x = 0;
                if (animal.legBR) animal.legBR.rotation.x = 0;
            }
            
            // Remove if too far from player
            const dx = animal.mesh.position.x - playerPos.x;
            const dz = animal.mesh.position.z - playerPos.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            
            if (dist > 80) {
                this.scene.remove(animal.mesh);
                this.animals.splice(i, 1);
            }
        }
    }
    
    trySpawnAnimal(playerPos) {
        // Spawn at random position around player
        const angle = Math.random() * Math.PI * 2;
        const dist = 25 + Math.random() * 30;
        
        const x = playerPos.x + Math.cos(angle) * dist;
        const z = playerPos.z + Math.sin(angle) * dist;
        const y = this.findGround(x, 100, z);
        
        if (y !== null && y > 1) {
            // Check biome for appropriate animals
            const types = ['pig', 'cow', 'sheep', 'chicken'];
            const type = types[Math.floor(Math.random() * types.length)];
            this.createAnimal(type, x, y, z);
        }
    }
    
    findGround(x, startY, z) {
        for (let y = Math.floor(startY); y >= 0; y--) {
            const block = this.world.getBlock(Math.floor(x), y, Math.floor(z));
            if (block !== 0 && block !== BlockTypes.WATER && block !== BlockTypes.LEAVES && 
                block !== BlockTypes.TALL_GRASS && block !== BlockTypes.FLOWER_RED && 
                block !== BlockTypes.FLOWER_YELLOW) {
                return y + 1;
            }
        }
        return null;
    }
    
    damageAnimal(animal, damage, knockbackDir) {
        animal.health -= damage;
        animal.hurtTime = 0.3;
        
        // Flash red
        animal.allMeshes.forEach(mesh => {
            mesh.material = animal.hurtMat;
        });
        
        // Apply knockback
        if (knockbackDir) {
            animal.velocity.x = knockbackDir.x * 8;
            animal.velocity.z = knockbackDir.z * 8;
        }
        
        if (animal.health <= 0) {
            // Animal died - return drops
            this.scene.remove(animal.mesh);
            const idx = this.animals.indexOf(animal);
            if (idx !== -1) this.animals.splice(idx, 1);
            return animal.drops;
        }
        
        return null;
    }
    
    getAnimalsNear(pos, range) {
        return this.animals.filter(animal => {
            const dx = animal.mesh.position.x - pos.x;
            const dy = animal.mesh.position.y - pos.y;
            const dz = animal.mesh.position.z - pos.z;
            return Math.sqrt(dx * dx + dy * dy + dz * dz) < range;
        });
    }
}
