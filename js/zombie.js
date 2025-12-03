import * as THREE from 'three';

export class ZombieManager {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.zombies = [];
        this.maxZombies = 3;
        this.spawnCooldown = 0;
        this.spawnInterval = 20; // Spawn less frequently
        
        this.createZombieMaterials();
    }
    
    createZombieMaterials() {
        // Minecraft zombie colors - green skin, cyan shirt, purple pants
        this.materials = {
            skin: new THREE.MeshLambertMaterial({ color: 0x4a7a4a }),
            skinDark: new THREE.MeshLambertMaterial({ color: 0x3a6a3a }),
            shirt: new THREE.MeshLambertMaterial({ color: 0x3a8a8a }),
            pants: new THREE.MeshLambertMaterial({ color: 0x4a3a6a }),
            hurt: new THREE.MeshBasicMaterial({ color: 0xff4444 })
        };
    }
    
    createZombie(x, y, z) {
        const zombie = new THREE.Group();
        
        // Minecraft zombie proportions (1.8 blocks tall)
        // Head: 8x8x8 pixels = 0.5 units
        const headGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        const head = new THREE.Mesh(headGeo, this.materials.skin);
        head.position.y = 1.55;
        zombie.add(head);
        
        // Face details - dark eye sockets
        const eyeSocketGeo = new THREE.BoxGeometry(0.15, 0.1, 0.05);
        const eyeSocketMat = new THREE.MeshBasicMaterial({ color: 0x1a3a1a });
        const leftSocket = new THREE.Mesh(eyeSocketGeo, eyeSocketMat);
        leftSocket.position.set(-0.12, 1.58, 0.26);
        zombie.add(leftSocket);
        const rightSocket = new THREE.Mesh(eyeSocketGeo, eyeSocketMat);
        rightSocket.position.set(0.12, 1.58, 0.26);
        zombie.add(rightSocket);
        
        // Mouth
        const mouthGeo = new THREE.BoxGeometry(0.2, 0.08, 0.05);
        const mouth = new THREE.Mesh(mouthGeo, eyeSocketMat);
        mouth.position.set(0, 1.42, 0.26);
        zombie.add(mouth);
        
        // Body: 8x12x4 pixels
        const bodyGeo = new THREE.BoxGeometry(0.5, 0.75, 0.25);
        const body = new THREE.Mesh(bodyGeo, this.materials.shirt);
        body.position.y = 0.925;
        zombie.add(body);
        
        // Arms: 4x12x4 pixels - extended forward like classic zombie
        const armGeo = new THREE.BoxGeometry(0.25, 0.75, 0.25);
        
        // Left arm pivot
        const leftArmPivot = new THREE.Group();
        leftArmPivot.position.set(-0.375, 1.2, 0);
        const leftArm = new THREE.Mesh(armGeo, this.materials.skin);
        leftArm.position.y = -0.375;
        leftArm.position.z = 0.35;
        leftArmPivot.add(leftArm);
        leftArmPivot.rotation.x = -Math.PI / 2.5; // Arms forward
        zombie.add(leftArmPivot);
        
        // Right arm pivot
        const rightArmPivot = new THREE.Group();
        rightArmPivot.position.set(0.375, 1.2, 0);
        const rightArm = new THREE.Mesh(armGeo, this.materials.skin);
        rightArm.position.y = -0.375;
        rightArm.position.z = 0.35;
        rightArmPivot.add(rightArm);
        rightArmPivot.rotation.x = -Math.PI / 2.5;
        zombie.add(rightArmPivot);
        
        // Legs: 4x12x4 pixels
        const legGeo = new THREE.BoxGeometry(0.25, 0.75, 0.25);
        
        // Left leg pivot
        const leftLegPivot = new THREE.Group();
        leftLegPivot.position.set(-0.125, 0.55, 0);
        const leftLeg = new THREE.Mesh(legGeo, this.materials.pants);
        leftLeg.position.y = -0.375;
        leftLegPivot.add(leftLeg);
        zombie.add(leftLegPivot);
        
        // Right leg pivot
        const rightLegPivot = new THREE.Group();
        rightLegPivot.position.set(0.125, 0.55, 0);
        const rightLeg = new THREE.Mesh(legGeo, this.materials.pants);
        rightLeg.position.y = -0.375;
        rightLegPivot.add(rightLeg);
        zombie.add(rightLegPivot);
        
        zombie.position.set(x, y, z);
        
        // Store all meshes for damage flash
        const allMeshes = [head, body, leftArm, rightArm, leftLeg, rightLeg];
        
        const zombieData = {
            mesh: zombie,
            velocity: new THREE.Vector3(),
            health: 20,
            speed: 1.8,
            attackCooldown: 0,
            hurtTime: 0,
            walkCycle: Math.random() * Math.PI * 2,
            leftLegPivot,
            rightLegPivot,
            leftArmPivot,
            rightArmPivot,
            allMeshes,
            originalMaterials: allMeshes.map(m => m.material)
        };
        
        this.scene.add(zombie);
        this.zombies.push(zombieData);
        
        return zombieData;
    }
    
    update(delta, playerPos, isNight, onPlayerHit) {
        this.spawnCooldown -= delta;
        
        // Spawn zombies at night (randomly)
        if (isNight && this.zombies.length < this.maxZombies && this.spawnCooldown <= 0) {
            this.spawnCooldown = this.spawnInterval + Math.random() * 15;
            this.trySpawnZombie(playerPos);
        }
        
        // Despawn zombies during day
        if (!isNight) {
            this.zombies.forEach(zombie => {
                this.scene.remove(zombie.mesh);
            });
            this.zombies = [];
            return;
        }
        
        // Update each zombie
        for (let i = this.zombies.length - 1; i >= 0; i--) {
            const zombie = this.zombies[i];
            
            // Update hurt flash
            if (zombie.hurtTime > 0) {
                zombie.hurtTime -= delta;
                if (zombie.hurtTime <= 0) {
                    // Restore original materials
                    zombie.allMeshes.forEach((mesh, idx) => {
                        mesh.material = zombie.originalMaterials[idx];
                    });
                }
            }
            
            // Apply knockback velocity with gravity
            if (zombie.velocity.length() > 0.1) {
                zombie.mesh.position.x += zombie.velocity.x * delta;
                zombie.mesh.position.z += zombie.velocity.z * delta;
                zombie.velocity.x *= 0.85;
                zombie.velocity.z *= 0.85;
            }
            
            // Direction to player (3D distance for proper range check)
            const dx = playerPos.x - zombie.mesh.position.x;
            const dy = playerPos.y - (zombie.mesh.position.y + 0.9); // Player eye vs zombie center
            const dz = playerPos.z - zombie.mesh.position.z;
            const dist2D = Math.sqrt(dx * dx + dz * dz);
            const dist3D = Math.sqrt(dx * dx + dy * dy + dz * dz);
            
            // Face player (horizontal only)
            zombie.mesh.rotation.y = Math.atan2(dx, dz);
            
            // Check if zombie can reach player (must be on similar Y level)
            const canReachPlayer = Math.abs(dy) < 2.0; // Within 2 blocks vertically
            const attackRange = 1.5;
            const inAttackRange = dist2D < attackRange && canReachPlayer;
            
            // Move towards player if not in attack range
            if (!inAttackRange && zombie.velocity.length() < 0.5) {
                // Only move if player is reachable (similar Y level or zombie can path)
                if (canReachPlayer || dist2D > 3) {
                    const moveX = (dx / dist2D) * zombie.speed * delta;
                    const moveZ = (dz / dist2D) * zombie.speed * delta;
                    
                    const newX = zombie.mesh.position.x + moveX;
                    const newZ = zombie.mesh.position.z + moveZ;
                    const groundY = this.findGround(newX, zombie.mesh.position.y + 2, newZ);
                    
                    if (groundY !== null) {
                        // Only move if ground is within 1 block of current height (no cliff jumping)
                        if (Math.abs(groundY - zombie.mesh.position.y) <= 1.2) {
                            zombie.mesh.position.x = newX;
                            zombie.mesh.position.z = newZ;
                            zombie.mesh.position.y = groundY;
                        }
                    }
                }
                
                // Walking animation
                zombie.walkCycle += delta * 6;
                const legSwing = Math.sin(zombie.walkCycle) * 0.6;
                zombie.leftLegPivot.rotation.x = legSwing;
                zombie.rightLegPivot.rotation.x = -legSwing;
                
                // Arm swing while walking
                zombie.leftArmPivot.rotation.x = -Math.PI / 2.5 + Math.sin(zombie.walkCycle) * 0.15;
                zombie.rightArmPivot.rotation.x = -Math.PI / 2.5 - Math.sin(zombie.walkCycle) * 0.15;
            }
            
            // Attack only if in range AND can reach player
            if (inAttackRange) {
                zombie.attackCooldown -= delta;
                
                // Attack animation - swing arms
                const attackAnim = Math.sin(zombie.attackCooldown * Math.PI * 2) * 0.3;
                zombie.leftArmPivot.rotation.x = -Math.PI / 2 + attackAnim;
                zombie.rightArmPivot.rotation.x = -Math.PI / 2 + attackAnim;
                
                if (zombie.attackCooldown <= 0) {
                    zombie.attackCooldown = 1.0;
                    // Calculate knockback direction (horizontal only)
                    const knockbackDir = { x: dx / dist2D, z: dz / dist2D };
                    onPlayerHit(5, knockbackDir);
                }
            }
            
            // Remove if too far
            if (dist2D > 64) {
                this.scene.remove(zombie.mesh);
                this.zombies.splice(i, 1);
            }
        }
    }
    
    trySpawnZombie(playerPos) {
        // Spawn at random position around player
        const angle = Math.random() * Math.PI * 2;
        const dist = 20 + Math.random() * 20;
        
        const x = playerPos.x + Math.cos(angle) * dist;
        const z = playerPos.z + Math.sin(angle) * dist;
        const y = this.findGround(x, 50, z);
        
        if (y !== null && y > 0) {
            this.createZombie(x, y, z);
        }
    }
    
    findGround(x, startY, z) {
        const ix = Math.floor(x);
        const iz = Math.floor(z);
        
        for (let y = Math.floor(startY); y >= 0; y--) {
            if (this.world.getBlock(ix, y, iz) !== 0) {
                return y + 1;
            }
        }
        return null;
    }
    
    damageZombie(zombie, amount, knockbackDir) {
        zombie.health -= amount;
        
        // Flash red
        zombie.hurtTime = 0.3;
        zombie.allMeshes.forEach(mesh => {
            mesh.material = this.materials.hurt;
        });
        
        // Apply knockback
        if (knockbackDir) {
            zombie.velocity.x = -knockbackDir.x * 8;
            zombie.velocity.z = -knockbackDir.z * 8;
        }
        
        if (zombie.health <= 0) {
            this.scene.remove(zombie.mesh);
            const idx = this.zombies.indexOf(zombie);
            if (idx !== -1) {
                this.zombies.splice(idx, 1);
            }
            return true; // Zombie died
        }
        return false;
    }
    
    getZombieAt(position, radius = 1) {
        for (const zombie of this.zombies) {
            const dx = zombie.mesh.position.x - position.x;
            const dy = zombie.mesh.position.y - position.y;
            const dz = zombie.mesh.position.z - position.z;
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (dist < radius) {
                return zombie;
            }
        }
        return null;
    }
}
