import * as THREE from 'three';
import { BlockTypes } from './blocks.js';

export class Player {
    constructor(camera, controls, world) {
        this.camera = camera;
        this.controls = controls;
        this.world = world;
        
        // Minecraft player dimensions
        this.width = 0.6;
        this.height = 1.8;
        this.eyeHeight = 1.62;
        
        this.velocity = new THREE.Vector3(0, 0, 0);
        
        // Minecraft-accurate physics
        this.gravity = -32; // blocks/s²
        this.jumpSpeed = 8.4; // Gives ~1.25 block jump height
        this.walkSpeed = 4.317; // blocks/s
        this.sprintSpeed = 5.612; // blocks/s
        this.swimSpeed = 2.0; // blocks/s in water
        this.friction = 0.91; // Ground friction
        this.airFriction = 0.98; // Air resistance
        this.waterFriction = 0.8; // Water resistance
        this.acceleration = 0.1; // Movement acceleration
        
        this.onGround = false;
        this.sprinting = false;
        this.wasOnGround = false;
        
        // Fall damage tracking
        this.fallStartY = 0;
        this.isFalling = false;
        this.onFallDamage = null; // Callback for fall damage
        
        // Swimming and drowning
        this.inWater = false;
        this.headUnderwater = false;
        this.airSupply = 300; // 15 seconds of air (20 ticks/sec)
        this.maxAirSupply = 300;
        this.onDrown = null; // Callback for drowning damage
        
        this.keys = {
            forward: false,
            backward: false,
            left: false,
            right: false
        };
        
        // Spawn player safely
        this.spawned = false;
        
        // Jump state
        this.jumpPressed = false;
        this.coyoteTime = 0; // Grace period for jumping after leaving ground
        
        // View bobbing
        this.bobTime = 0;
        this.bobAmount = 0;
    }
    
    findSpawnPoint() {
        // Spawn at center of initial chunk area
        const cx = this.world.chunkSize * this.world.renderDistance;
        const cz = this.world.chunkSize * this.world.renderDistance;
        
        // Find highest block at spawn location
        for (let y = 60; y >= 0; y--) {
            if (this.world.getBlock(cx, y, cz) !== 0) {
                return { x: cx + 0.5, y: y + 2.62, z: cz + 0.5 };
            }
        }
        return { x: cx + 0.5, y: 25, z: cz + 0.5 };
    }

    onKeyDown(e) {
        switch (e.code) {
            case 'KeyW': this.keys.forward = true; break;
            case 'KeyS': this.keys.backward = true; break;
            case 'KeyA': this.keys.left = true; break;
            case 'KeyD': this.keys.right = true; break;
            case 'Space':
                this.jumpPressed = true;
                this.tryJump();
                break;
            case 'ShiftLeft': this.sprinting = true; break;
        }
    }
    
    tryJump() {
        // In water, swim up instead of jump
        if (this.inWater) {
            // Swimming: space gives upward velocity
            this.velocity.y = 4.5; // Strong upward push
            return;
        }
        
        // Normal jump - only if on ground or in coyote time
        if (this.onGround || this.coyoteTime > 0) {
            this.velocity.y = this.jumpSpeed;
            this.onGround = false;
            this.coyoteTime = 0;
            this.jumpPressed = false;
        }
    }

    onKeyUp(e) {
        switch (e.code) {
            case 'KeyW': this.keys.forward = false; break;
            case 'KeyS': this.keys.backward = false; break;
            case 'KeyA': this.keys.left = false; break;
            case 'KeyD': this.keys.right = false; break;
            case 'Space': this.jumpPressed = false; break;
            case 'ShiftLeft': this.sprinting = false; break;
        }
    }

    update(delta) {
        // Safe spawn on first update
        if (!this.spawned) {
            const spawn = this.findSpawnPoint();
            this.camera.position.set(spawn.x, spawn.y, spawn.z);
            this.velocity.set(0, 0, 0);
            this.spawned = true;
            this.onGround = true;
            return;
        }
        
        // Clamp delta to prevent physics explosions
        delta = Math.min(delta, 0.05);
        
        // Check if in water
        const pos = this.camera.position;
        const feetY = pos.y - this.eyeHeight;
        const headY = pos.y;
        
        const blockAtFeet = this.world.getBlock(Math.floor(pos.x), Math.floor(feetY), Math.floor(pos.z));
        const blockAtHead = this.world.getBlock(Math.floor(pos.x), Math.floor(headY), Math.floor(pos.z));
        
        this.inWater = blockAtFeet === BlockTypes.WATER || blockAtHead === BlockTypes.WATER;
        this.headUnderwater = blockAtHead === BlockTypes.WATER;
        
        // Drowning logic
        if (this.headUnderwater) {
            this.airSupply -= delta * 20; // Lose 1 bubble per second (20 ticks)
            if (this.airSupply <= 0) {
                this.airSupply = 0;
                // Drowning damage every 0.5 seconds
                if (this.onDrown && Math.floor(Date.now() / 500) !== this.lastDrownTick) {
                    this.lastDrownTick = Math.floor(Date.now() / 500);
                    this.onDrown(2);
                }
            }
        } else {
            // Recover air when not underwater
            this.airSupply = Math.min(this.airSupply + delta * 60, this.maxAirSupply);
        }
        
        // Apply gravity - Minecraft water physics
        if (!this.onGround) {
            if (this.inWater) {
                // Water: reduced gravity, slight drag
                this.velocity.y += this.gravity * 0.6 * delta;
                // Light drag - water slows but doesn't feel thick
                this.velocity.y *= 0.92;
            } else {
                this.velocity.y += this.gravity * delta;
            }
        }
        
        // Terminal velocity
        const terminalVel = this.inWater ? -5.0 : -78.4;
        this.velocity.y = Math.max(this.velocity.y, terminalVel);
        
        // Get input direction
        const inputDir = new THREE.Vector3();
        if (this.keys.forward) inputDir.z -= 1;
        if (this.keys.backward) inputDir.z += 1;
        if (this.keys.left) inputDir.x -= 1;
        if (this.keys.right) inputDir.x += 1;
        
        // Camera-relative movement
        const camDir = new THREE.Vector3();
        this.camera.getWorldDirection(camDir);
        camDir.y = 0;
        camDir.normalize();
        
        const right = new THREE.Vector3();
        right.crossVectors(camDir, new THREE.Vector3(0, 1, 0)).normalize();
        
        // Calculate target velocity
        let speed = this.sprinting ? this.sprintSpeed : this.walkSpeed;
        if (this.inWater) speed = this.walkSpeed * 0.8; // Swimming is slightly slower than walking
        
        let targetVelX = 0;
        let targetVelZ = 0;
        
        if (inputDir.lengthSq() > 0) {
            inputDir.normalize();
            targetVelX = (camDir.x * -inputDir.z + right.x * inputDir.x) * speed;
            targetVelZ = (camDir.z * -inputDir.z + right.z * inputDir.x) * speed;
        }
        
        // Smooth acceleration
        let accel = this.onGround ? 0.6 : 0.2;
        if (this.inWater) accel = 0.5; // Responsive in water
        
        this.velocity.x = this.velocity.x + (targetVelX - this.velocity.x) * accel;
        this.velocity.z = this.velocity.z + (targetVelZ - this.velocity.z) * accel;
        
        // Apply friction when not moving
        if (inputDir.lengthSq() === 0) {
            let fric = this.onGround ? this.friction : this.airFriction;
            if (this.inWater) fric = 0.95; // Glide in water
            this.velocity.x *= fric;
            this.velocity.z *= fric;
        }
        
        // Stop tiny movements
        if (Math.abs(this.velocity.x) < 0.001) this.velocity.x = 0;
        if (Math.abs(this.velocity.z) < 0.001) this.velocity.z = 0;
        
        this.moveWithCollision(delta);
        
        // Coyote time - allows jumping shortly after leaving ground
        if (this.onGround) {
            this.coyoteTime = 0.1; // 100ms grace period
        } else {
            this.coyoteTime = Math.max(0, this.coyoteTime - delta);
        }
        
        // Try jump each frame (jump buffering)
        if (this.jumpPressed) {
            this.tryJump();
        }
        
        // View bobbing
        this.updateViewBob(delta);
    }
    
    updateViewBob(delta) {
        const isMoving = this.onGround && (this.keys.forward || this.keys.backward || this.keys.left || this.keys.right);
        
        if (isMoving) {
            const speed = this.sprinting ? 12 : 8;
            this.bobTime += delta * speed;
            this.bobAmount = Math.min(this.bobAmount + delta * 4, 1);
        } else {
            this.bobAmount = Math.max(this.bobAmount - delta * 4, 0);
        }
        
        // Apply bob to camera
        const bobX = Math.sin(this.bobTime) * 0.02 * this.bobAmount;
        const bobY = Math.abs(Math.sin(this.bobTime * 2)) * 0.015 * this.bobAmount;
        
        this.camera.position.y += bobY;
        // Store for hand animation sync
        this.currentBobX = bobX;
        this.currentBobY = bobY;
    }

    moveWithCollision(delta) {
        const pos = this.camera.position;
        const hw = this.width / 2;
        const feetY = pos.y - this.eyeHeight;
        
        // Apply gravity to velocity
        const newVelY = this.velocity.y;
        
        // Try to move in Y first (vertical)
        const targetY = pos.y + newVelY * delta;
        const targetFeetY = targetY - this.eyeHeight;
        
        if (newVelY <= 0) {
            // Falling or on ground
            // Track fall start
            if (!this.isFalling && !this.onGround) {
                this.isFalling = true;
                this.fallStartY = pos.y;
            }
            
            // Check if there's ground below
            const groundCheck = this.getGroundBelow(pos.x, targetFeetY, pos.z);
            
            if (groundCheck !== null && targetFeetY <= groundCheck) {
                // Land on ground - calculate fall damage
                if (this.isFalling) {
                    const fallDistance = this.fallStartY - (groundCheck + this.eyeHeight);
                    // Minecraft: damage = fallDistance - 3 (no damage for falls <= 3 blocks)
                    if (fallDistance > 3 && this.onFallDamage) {
                        const damage = Math.floor(fallDistance - 3);
                        this.onFallDamage(damage);
                    }
                    this.isFalling = false;
                }
                
                pos.y = groundCheck + this.eyeHeight;
                this.velocity.y = 0;
                this.onGround = true;
            } else {
                // Keep falling
                pos.y = targetY;
                this.onGround = false;
            }
        } else {
            // Jumping up - check for ceiling
            if (!this.checkCollisionAt(pos.x, targetY, pos.z)) {
                pos.y = targetY;
                this.onGround = false;
            } else {
                // Hit ceiling, stop upward movement
                this.velocity.y = 0;
            }
        }
        
        // Horizontal movement - X axis
        const targetX = pos.x + this.velocity.x * delta;
        if (!this.checkCollisionAt(targetX, pos.y, pos.z)) {
            pos.x = targetX;
        } else {
            // Blocked - try to slide along wall
            this.velocity.x = 0;
        }
        
        // Horizontal movement - Z axis
        const targetZ = pos.z + this.velocity.z * delta;
        if (!this.checkCollisionAt(pos.x, pos.y, targetZ)) {
            pos.z = targetZ;
        } else {
            // Blocked - try to slide along wall
            this.velocity.z = 0;
        }
        
        // Re-check ground after horizontal movement (walked off edge?)
        if (this.onGround) {
            const currentFeetY = pos.y - this.eyeHeight;
            const groundBelow = this.getGroundBelow(pos.x, currentFeetY, pos.z);
            if (groundBelow === null || currentFeetY > groundBelow + 0.1) {
                this.onGround = false;
            }
        }
        
        // No horizontal boundaries - infinite world
        
        // Bedrock floor
        if (pos.y < this.eyeHeight + 1) {
            pos.y = this.eyeHeight + 1;
            this.velocity.y = 0;
            this.onGround = true;
        }
    }
    
    getGroundBelow(x, feetY, z) {
        const hw = this.width / 2 - 0.01;
        
        // Check corners of player hitbox for ground
        const corners = [
            [x - hw, z - hw],
            [x + hw, z - hw],
            [x - hw, z + hw],
            [x + hw, z + hw]
        ];
        
        let highestGround = null;
        
        for (const [cx, cz] of corners) {
            // Check blocks from feet level down
            for (let checkY = Math.floor(feetY + 0.5); checkY >= Math.floor(feetY) - 1; checkY--) {
                const block = this.world.getBlock(Math.floor(cx), checkY, Math.floor(cz));
                // Water is not solid - can't stand on it
                if (block && !this.isNonSolidBlock(block)) {
                    const groundTop = checkY + 1;
                    if (highestGround === null || groundTop > highestGround) {
                        highestGround = groundTop;
                    }
                    break;
                }
            }
        }
        
        return highestGround;
    }
    
    // Blocks that don't have collision
    isNonSolidBlock(blockType) {
        return blockType === BlockTypes.WATER ||
               blockType === BlockTypes.TALL_GRASS ||
               blockType === BlockTypes.FLOWER_RED ||
               blockType === BlockTypes.FLOWER_YELLOW ||
               blockType === BlockTypes.DEAD_BUSH ||
               blockType === BlockTypes.MUSHROOM_RED ||
               blockType === BlockTypes.MUSHROOM_BROWN ||
               blockType === BlockTypes.SUGAR_CANE ||
               blockType === BlockTypes.SNOW; // Snow layers have no collision
    }

    checkCollisionAt(x, y, z) {
        const hw = this.width / 2 - 0.01;
        const feetY = y - this.eyeHeight;
        
        // Check player bounding box against world blocks
        const minX = Math.floor(x - hw);
        const maxX = Math.floor(x + hw);
        const minY = Math.floor(feetY);
        const maxY = Math.floor(feetY + this.height - 0.01);
        const minZ = Math.floor(z - hw);
        const maxZ = Math.floor(z + hw);
        
        for (let bx = minX; bx <= maxX; bx++) {
            for (let by = minY; by <= maxY; by++) {
                for (let bz = minZ; bz <= maxZ; bz++) {
                    const block = this.world.getBlock(bx, by, bz);
                    // Only collide with solid blocks
                    if (block && !this.isNonSolidBlock(block)) {
                        // Check actual AABB intersection
                        if (this.boxIntersectsBlock(x, feetY, z, hw, this.height, bx, by, bz)) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }
    
    boxIntersectsBlock(px, py, pz, hw, height, bx, by, bz) {
        // Player box
        const pMinX = px - hw;
        const pMaxX = px + hw;
        const pMinY = py;
        const pMaxY = py + height;
        const pMinZ = pz - hw;
        const pMaxZ = pz + hw;
        
        // Block box (1x1x1)
        const bMinX = bx;
        const bMaxX = bx + 1;
        const bMinY = by;
        const bMaxY = by + 1;
        const bMinZ = bz;
        const bMaxZ = bz + 1;
        
        // AABB intersection test
        return pMinX < bMaxX && pMaxX > bMinX &&
               pMinY < bMaxY && pMaxY > bMinY &&
               pMinZ < bMaxZ && pMaxZ > bMinZ;
    }

    isBlockingPos(bx, by, bz) {
        const pos = this.camera.position;
        const hw = this.width / 2;
        const feetY = pos.y - this.eyeHeight;
        
        // AABB intersection test
        return (
            pos.x - hw < bx + 1 && pos.x + hw > bx &&
            feetY < by + 1 && feetY + this.height > by &&
            pos.z - hw < bz + 1 && pos.z + hw > bz
        );
    }
}
