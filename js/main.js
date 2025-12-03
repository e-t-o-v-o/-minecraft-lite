import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { World } from './world.js';
import { Player } from './player.js';
import { Inventory } from './inventory.js';
import { TextureManager } from './textures.js';
import { BlockTypes, getBlockDrop, getBreakTime, getSwordDamage, ToolProperties, getItemCategory, ItemCategory, FoodProperties } from './blocks.js';
import { BlockBreakingSystem } from './blockBreaking.js';
import { DroppedItemManager } from './droppedItem.js';
import { DayNightCycle } from './dayNight.js';
import { ZombieManager } from './zombie.js';
import { AnimalManager } from './animals.js';

class MinecraftLite {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: false });
        this.clock = new THREE.Clock();
        this.textureManager = new TextureManager();
        this.lastTime = performance.now();
        this.frameCount = 0;
        this.fps = 0;
        
        // Input state
        this.mouseDown = false;
        this.mouseButton = -1;
        
        this.init();
    }

    init() {
        // Renderer - optimized settings
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(1); // Force pixel ratio 1 for performance
        this.renderer.setClearColor(0x9dc4e0);
        this.renderer.shadowMap.enabled = false; // Disable shadows for performance
        document.body.appendChild(this.renderer.domElement);

        // Textures
        this.textureManager.loadTextures();

        // Sky
        this.createSky();

        // Lighting
        this.setupLighting();

        // Controls
        this.controls = new PointerLockControls(this.camera, document.body);

        // World
        this.world = new World(this.scene, this.textureManager);
        this.world.generate();

        // Player
        this.player = new Player(this.camera, this.controls, this.world);
        
        // Fall damage callback
        this.player.onFallDamage = (damage) => {
            this.playerHealth -= damage;
            this.hurtTime = 0.3;
            
            if (this.playerHealth <= 0) {
                this.playerHealth = 0;
                this.showDeathScreen();
            }
            this.updateHealthBar();
        };

        // Inventory
        this.inventory = new Inventory(this.textureManager);

        // Block selection highlight
        this.createBlockHighlight();

        // Block breaking system
        this.blockBreaking = new BlockBreakingSystem(this.scene);

        // Dropped items
        this.droppedItems = new DroppedItemManager(this.scene, this.textureManager);

        // Day/night cycle
        this.dayNight = new DayNightCycle(this.scene);
        
        // Zombies
        this.zombies = new ZombieManager(this.scene, this.world);
        this.playerHealth = 100;
        this.hurtTime = 0;
        this.attackCooldown = 0; // Prevent attack spam
        
        // Hunger system
        this.playerHunger = 100; // 10 hunger bars = 100 points
        this.saturation = 50; // Hidden saturation
        this.hungerTimer = 0;
        this.exhaustion = 0; // Builds up from actions
        
        // Animals
        this.animals = new AnimalManager(this.scene, this.world);
        
        // Drowning callback
        this.player.onDrown = (damage) => {
            this.takeDamage(damage);
        };
        
        // XP and score
        this.xp = 0;
        this.xpLevel = 0;
        this.score = 0;
        
        // Bed spawn point
        this.bedSpawnPoint = null;

        // Hand/arm for punching animation
        this.createPlayerHand();

        // Events
        this.setupEvents();

        // Start
        this.animate();
    }

    createPlayerHand() {
        // Hand group for arm + held item
        this.handGroup = new THREE.Group();
        this.handGroup.position.set(0.4, -0.35, -0.5);
        
        // Arm mesh
        const armGeo = new THREE.BoxGeometry(0.12, 0.35, 0.12);
        const armMat = new THREE.MeshLambertMaterial({ color: 0xd4a574 }); // Skin color
        this.playerArm = new THREE.Mesh(armGeo, armMat);
        this.playerArm.position.set(0, 0, 0);
        this.handGroup.add(this.playerArm);
        
        // Held item container
        this.heldItemMesh = null;
        this.currentHeldType = null;
        
        this.camera.add(this.handGroup);
        this.scene.add(this.camera);
        
        this.handSwingTime = 0;
        this.isSwinging = false;
    }
    
    updateHeldItem() {
        const item = this.inventory.getSelectedItem();
        const itemType = item ? item.type : null;
        
        // Only update if item changed
        if (itemType === this.currentHeldType) return;
        this.currentHeldType = itemType;
        
        // Remove old held item
        if (this.heldItemMesh) {
            this.handGroup.remove(this.heldItemMesh);
            this.heldItemMesh = null;
        }
        
        if (!itemType) return;
        
        const category = getItemCategory(itemType);
        const toolProps = ToolProperties[itemType];
        
        if (toolProps) {
            // Create tool mesh
            this.heldItemMesh = this.createToolMesh(toolProps.type, toolProps.material);
        } else if (category === ItemCategory.BLOCK) {
            // Create block mesh
            this.heldItemMesh = this.createBlockMesh(itemType);
        } else {
            // Material items (coal, diamond, etc) - small cube
            this.heldItemMesh = this.createMaterialMesh(itemType);
        }
        
        if (this.heldItemMesh) {
            this.handGroup.add(this.heldItemMesh);
        }
    }
    
    createToolMesh(toolType, material) {
        const group = new THREE.Group();
        
        // Material colors
        const materialColors = {
            wood: 0x8B5A2B,
            stone: 0x888888,
            iron: 0xCCCCCC,
            diamond: 0x4AE8E8
        };
        const handleColor = 0x8B4513;
        const headColor = materialColors[material] || 0x888888;
        
        // Handle
        const handleGeo = new THREE.BoxGeometry(0.06, 0.35, 0.06);
        const handleMat = new THREE.MeshLambertMaterial({ color: handleColor });
        const handle = new THREE.Mesh(handleGeo, handleMat);
        handle.position.set(0, -0.05, 0);
        group.add(handle);
        
        // Tool head
        const headMat = new THREE.MeshLambertMaterial({ color: headColor });
        
        if (toolType === 'sword') {
            // Sword blade
            const bladeGeo = new THREE.BoxGeometry(0.06, 0.3, 0.02);
            const blade = new THREE.Mesh(bladeGeo, headMat);
            blade.position.set(0, 0.25, 0);
            group.add(blade);
            // Sword tip
            const tipGeo = new THREE.BoxGeometry(0.04, 0.08, 0.02);
            const tip = new THREE.Mesh(tipGeo, headMat);
            tip.position.set(0, 0.42, 0);
            group.add(tip);
        } else if (toolType === 'pickaxe') {
            // Pickaxe head
            const headGeo = new THREE.BoxGeometry(0.25, 0.08, 0.04);
            const head = new THREE.Mesh(headGeo, headMat);
            head.position.set(0, 0.2, 0);
            group.add(head);
        } else if (toolType === 'axe') {
            // Axe head
            const headGeo = new THREE.BoxGeometry(0.15, 0.15, 0.04);
            const head = new THREE.Mesh(headGeo, headMat);
            head.position.set(0.05, 0.2, 0);
            group.add(head);
        } else if (toolType === 'shovel') {
            // Shovel head
            const headGeo = new THREE.BoxGeometry(0.1, 0.15, 0.02);
            const head = new THREE.Mesh(headGeo, headMat);
            head.position.set(0, 0.22, 0);
            group.add(head);
        }
        
        group.position.set(0.05, 0.1, -0.1);
        group.rotation.set(-0.3, 0.2, 0.3);
        
        return group;
    }
    
    createBlockMesh(blockType) {
        const geo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
        const texture = this.textureManager.getTexture(blockType);
        const mat = new THREE.MeshLambertMaterial({ 
            map: texture,
            transparent: blockType === BlockTypes.GLASS || blockType === BlockTypes.LEAVES
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(0.05, 0.15, -0.15);
        mesh.rotation.set(0.3, 0.8, 0.2);
        return mesh;
    }
    
    createMaterialMesh(itemType) {
        // Small item representation
        const colors = {
            [BlockTypes.COAL]: 0x222222,
            [BlockTypes.DIAMOND]: 0x4AE8E8,
            [BlockTypes.IRON_INGOT]: 0xCCCCCC,
            [BlockTypes.GOLD_INGOT]: 0xFFD700,
            [BlockTypes.STICK]: 0x8B4513
        };
        const geo = new THREE.BoxGeometry(0.1, 0.15, 0.05);
        const mat = new THREE.MeshLambertMaterial({ color: colors[itemType] || 0x888888 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(0.05, 0.1, -0.1);
        mesh.rotation.set(0.2, 0.5, 0.1);
        return mesh;
    }

    createBlockHighlight() {
        // Wireframe box for block selection (like Minecraft)
        const geo = new THREE.BoxGeometry(1.002, 1.002, 1.002);
        const edges = new THREE.EdgesGeometry(geo);
        const mat = new THREE.LineBasicMaterial({ 
            color: 0x000000, 
            linewidth: 2,
            transparent: true,
            opacity: 0.4
        });
        this.blockHighlight = new THREE.LineSegments(edges, mat);
        this.blockHighlight.visible = false;
        this.scene.add(this.blockHighlight);
    }

    createSky() {
        // Add fog for distance fade (like Minecraft) - matches render distance
        this.scene.fog = new THREE.Fog(0x9dc4e0, 30, 70);
        
        const skyGeo = new THREE.SphereGeometry(400, 32, 32);
        this.skyMaterial = new THREE.ShaderMaterial({
            uniforms: {
                topColor: { value: new THREE.Color(0x78a7ff) },
                bottomColor: { value: new THREE.Color(0x9dc4e0) },
                offset: { value: 20 },
                exponent: { value: 0.4 }
            },
            vertexShader: `
                varying vec3 vWorldPosition;
                void main() {
                    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                    vWorldPosition = worldPosition.xyz;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform vec3 topColor;
                uniform vec3 bottomColor;
                uniform float offset;
                uniform float exponent;
                varying vec3 vWorldPosition;
                void main() {
                    float h = normalize(vWorldPosition + offset).y;
                    gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
                }
            `,
            side: THREE.BackSide
        });
        this.scene.add(new THREE.Mesh(skyGeo, this.skyMaterial));
    }

    setupLighting() {
        const ambient = new THREE.AmbientLight(0xffffff, 0.7);
        this.scene.add(ambient);

        const sun = new THREE.DirectionalLight(0xffffff, 0.8);
        sun.position.set(100, 150, 100);
        this.scene.add(sun);

        const hemi = new THREE.HemisphereLight(0x87ceeb, 0x8b7355, 0.4);
        this.scene.add(hemi);
    }

    setupEvents() {
        const blocker = document.getElementById('blocker');

        document.getElementById('instructions').addEventListener('click', () => {
            this.controls.lock();
        });

        this.controls.addEventListener('lock', () => {
            blocker.classList.add('hidden');
        });

        this.controls.addEventListener('unlock', () => {
            if (!this.inventory.isOpen) {
                blocker.classList.remove('hidden');
            }
        });

        document.addEventListener('mousedown', (e) => this.onMouseDown(e));
        document.addEventListener('mouseup', (e) => this.onMouseUp(e));
        document.addEventListener('keydown', (e) => this.onKeyDown(e));
        document.addEventListener('keyup', (e) => this.onKeyUp(e));
        document.addEventListener('contextmenu', (e) => e.preventDefault());
        document.addEventListener('wheel', (e) => this.onWheel(e));
        window.addEventListener('resize', () => this.onResize());
        
        // Respawn button
        document.getElementById('respawn-btn').addEventListener('click', () => {
            this.respawn();
            this.controls.lock();
        });
    }

    onWheel(e) {
        if (!this.controls.isLocked || this.inventory.isOpen) return;
        
        // Scroll through hotbar slots
        let newSlot = this.inventory.selectedSlot;
        if (e.deltaY > 0) {
            newSlot = (newSlot + 1) % 9;
        } else {
            newSlot = (newSlot - 1 + 9) % 9;
        }
        this.inventory.selectSlot(newSlot);
    }

    onMouseDown(e) {
        if (!this.controls.isLocked || this.inventory.isOpen) return;

        this.mouseDown = true;
        this.mouseButton = e.button;

        if (e.button === 0) {
            // Left click - attack or break
            this.startSwing();
            
            // Check for entity hit (zombies and animals)
            this.tryAttackEntity();
        } else if (e.button === 2) {
            // Right click - interact, eat, or place block
            const hit = this.getBlockHit();
            const item = this.inventory.getSelectedItem();
            
            // Check if holding food - try to eat first
            if (item && FoodProperties[item.type]) {
                if (this.tryEat()) {
                    return;
                }
            }
            
            if (hit) {
                const hitBlockType = hit.object.userData.blockType;
                
                // Check if clicking on crafting table
                if (hitBlockType === BlockTypes.CRAFTING_TABLE) {
                    this.inventory.toggle();
                    if (this.inventory.isOpen) {
                        this.controls.unlock();
                    }
                    return;
                }
                
                // Check if clicking on bed
                if (hitBlockType === BlockTypes.BED) {
                    this.useBed(hit);
                    return;
                }
                
                // Check if clicking on chest
                if (hitBlockType === BlockTypes.CHEST) {
                    this.openChest(hit);
                    return;
                }
                
                // Otherwise, place block (only if it's a placeable block)
                if (item && item.count > 0 && getItemCategory(item.type) === ItemCategory.BLOCK) {
                    const px = Math.floor(hit.point.x + hit.face.normal.x * 0.5);
                    const py = Math.floor(hit.point.y + hit.face.normal.y * 0.5);
                    const pz = Math.floor(hit.point.z + hit.face.normal.z * 0.5);
                    
                    if (!this.player.isBlockingPos(px, py, pz)) {
                        if (this.world.placeBlock(px, py, pz, item.type)) {
                            this.inventory.removeItem(this.inventory.selectedSlot, 1);
                            this.startSwing();
                        }
                    }
                }
            }
        }
    }
    
    useBed(hit) {
        // Can only sleep at night
        if (!this.dayNight.isNight()) {
            // Show message - can't sleep during day
            return;
        }
        
        // Set spawn point
        const bx = Math.floor(hit.point.x - hit.face.normal.x * 0.5);
        const by = Math.floor(hit.point.y - hit.face.normal.y * 0.5);
        const bz = Math.floor(hit.point.z - hit.face.normal.z * 0.5);
        
        this.bedSpawnPoint = { x: bx + 0.5, y: by + 1.62, z: bz + 0.5 };
        
        // Skip to morning
        this.dayNight.skipToMorning();
    }
    
    openChest(hit) {
        // For now, just open inventory - could implement chest storage later
        this.inventory.toggle();
        if (this.inventory.isOpen) {
            this.controls.unlock();
        }
    }

    onMouseUp(e) {
        if (e.button === this.mouseButton) {
            this.mouseDown = false;
            this.mouseButton = -1;
            this.blockBreaking.stopBreaking();
        }
    }

    startSwing() {
        this.isSwinging = true;
        this.handSwingTime = 0;
    }

    updateHandAnimation(delta) {
        // Update held item mesh
        this.updateHeldItem();
        
        // Base position
        let handX = 0.4;
        let handY = -0.35;
        let handZ = -0.5;
        let handRotX = -0.1;
        let handRotZ = 0;
        
        // Swing animation
        if (this.isSwinging) {
            this.handSwingTime += delta * 10;
            
            const swing = Math.sin(this.handSwingTime * Math.PI);
            handRotX = -0.1 - swing * 1.0;
            handRotZ = swing * 0.3;
            handZ = -0.5 + swing * 0.15;
            handY = -0.35 - swing * 0.1;
            
            if (this.handSwingTime >= 1) {
                this.isSwinging = false;
                this.handSwingTime = 0;
            }
        }
        
        // View bob sync
        if (this.player.currentBobX !== undefined) {
            handX += this.player.currentBobX * 2;
            handY += this.player.currentBobY * 1.5;
        }
        
        this.handGroup.position.set(handX, handY, handZ);
        this.handGroup.rotation.x = handRotX;
        this.handGroup.rotation.z = handRotZ;
        
        // Continuous swing while mining
        if (this.mouseDown && this.mouseButton === 0 && !this.isSwinging) {
            this.startSwing();
        }
    }

    updateFOV(delta) {
        // Sprint FOV effect (like Minecraft)
        const targetFOV = this.player.sprinting && this.player.onGround ? 80 : 70;
        const currentFOV = this.camera.fov;
        const newFOV = currentFOV + (targetFOV - currentFOV) * delta * 8;
        
        if (Math.abs(newFOV - currentFOV) > 0.01) {
            this.camera.fov = newFOV;
            this.camera.updateProjectionMatrix();
        }
    }

    getBlockHit() {
        // Use custom voxel raycast - much faster than Three.js raycaster
        const direction = new THREE.Vector3(0, 0, -1);
        direction.applyQuaternion(this.camera.quaternion);
        
        const hit = this.world.raycastBlock(this.camera.position, direction, 5);
        
        if (hit) {
            // Convert to format expected by rest of code
            return {
                point: hit.point,
                face: { normal: hit.normal },
                object: {
                    userData: {
                        blockType: hit.blockType,
                        blockPos: hit.blockPos
                    }
                }
            };
        }
        return null;
    }

    onKeyDown(e) {
        if (e.code === 'KeyE') {
            this.inventory.toggle();
            if (this.inventory.isOpen) {
                this.controls.unlock();
            } else {
                this.controls.lock();
            }
            return;
        }

        if (this.inventory.isOpen) return;

        if (e.code >= 'Digit1' && e.code <= 'Digit9') {
            this.inventory.selectSlot(parseInt(e.code.replace('Digit', '')) - 1);
        }

        this.player.onKeyDown(e);
    }

    onKeyUp(e) {
        this.player.onKeyUp(e);
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = Math.min(this.clock.getDelta(), 0.1);

        if (this.controls.isLocked && !this.inventory.isOpen) {
            this.player.update(delta);
            this.updateBlockHighlight();
            this.updateBlockBreaking(delta);
            this.updateHandAnimation(delta);
            this.updateFOV(delta);
        } else {
            this.blockHighlight.visible = false;
            this.blockBreaking.stopBreaking();
        }

        // Update dropped items
        this.droppedItems.update(
            delta,
            this.camera.position,
            this.world,
            (blockType, count) => {
                return this.inventory.addItem(blockType, count);
            }
        );
        
        // Update chunks based on player position
        this.chunkUpdateTimer = (this.chunkUpdateTimer || 0) + delta;
        if (this.chunkUpdateTimer > 0.5) {
            this.chunkUpdateTimer = 0;
            this.world.updateChunks(this.camera.position.x, this.camera.position.z);
        }
        
        // Batch rebuild meshes if needed (after block place/break)
        this.world.rebuildIfNeeded();
        
        // Update day/night cycle
        this.dayNight.setSkyMaterial(this.skyMaterial);
        this.dayNight.update(delta, this.camera.position);
        
        // Update hurt flash
        if (this.hurtTime > 0) {
            this.hurtTime -= delta;
            const overlay = document.getElementById('hurt-overlay');
            if (overlay) {
                overlay.style.opacity = this.hurtTime > 0 ? '0.4' : '0';
            }
        }
        
        // Update attack cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown -= delta;
        }
        
        // Update zombies
        this.zombies.update(
            delta, 
            this.camera.position, 
            this.dayNight.isNight(),
            (damage, knockbackDir) => {
                this.takeDamage(damage, knockbackDir);
            }
        );
        
        // Update animals
        this.animals.update(delta, this.camera.position);
        
        // Update hunger system
        this.updateHunger(delta);
        
        // Update air bubbles display
        this.updateAirBubbles();

        // FPS counter
        this.frameCount++;
        const now = performance.now();
        if (now - this.lastTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastTime = now;
        }

        document.getElementById('fps').textContent = `FPS: ${this.fps}`;
        const p = this.camera.position;
        document.getElementById('position').textContent = `Pos: ${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}`;
        
        // Time display
        const timeEl = document.getElementById('time-display');
        if (timeEl) {
            timeEl.textContent = `${this.dayNight.getTimeString()} (${this.dayNight.getTimeOfDay()})`;
        }

        this.renderer.render(this.scene, this.camera);
    }
    
    updateHealthBar() {
        const hearts = document.querySelectorAll('.heart');
        const fullHearts = Math.ceil(this.playerHealth / 10);
        hearts.forEach((heart, i) => {
            if (i < fullHearts) {
                heart.classList.remove('empty');
                heart.classList.add('full');
            } else {
                heart.classList.remove('full');
                heart.classList.add('empty');
            }
        });
    }
    
    addXP(amount) {
        this.xp += amount;
        
        // Level up every 10 XP
        const xpForLevel = 10 + this.xpLevel * 5;
        while (this.xp >= xpForLevel) {
            this.xp -= xpForLevel;
            this.xpLevel++;
        }
        
        this.updateXPBar();
    }
    
    updateXPBar() {
        const xpForLevel = 10 + this.xpLevel * 5;
        const progress = (this.xp / xpForLevel) * 100;
        
        const fill = document.getElementById('xp-fill');
        const level = document.getElementById('xp-level');
        
        if (fill) fill.style.width = `${progress}%`;
        if (level) level.textContent = this.xpLevel;
    }
    
    takeDamage(damage, knockbackDir = null) {
        if (this.playerHealth <= 0) return;
        
        this.playerHealth -= damage;
        this.hurtTime = 0.3;
        
        // Apply knockback
        if (knockbackDir) {
            this.player.velocity.x = knockbackDir.x * 5;
            this.player.velocity.z = knockbackDir.z * 5;
        }
        
        // Check death
        if (this.playerHealth <= 0) {
            this.playerHealth = 0;
            this.showDeathScreen();
        }
        
        this.updateHealthBar();
    }
    
    updateHunger(delta) {
        // Exhaustion from actions
        if (this.player.sprinting && (this.player.keys.forward || this.player.keys.backward)) {
            this.exhaustion += delta * 1.0; // Sprinting
        }
        if (this.player.inWater) {
            this.exhaustion += delta * 0.5; // Swimming
        }
        
        // Convert exhaustion to hunger loss
        if (this.exhaustion >= 4) {
            this.exhaustion -= 4;
            if (this.saturation > 0) {
                this.saturation = Math.max(0, this.saturation - 10);
            } else {
                this.playerHunger = Math.max(0, this.playerHunger - 10);
            }
            this.updateHungerBar();
        }
        
        // Natural hunger drain (slower)
        this.hungerTimer += delta;
        if (this.hungerTimer >= 4) { // Every 4 seconds
            this.hungerTimer = 0;
            if (this.saturation > 0) {
                this.saturation = Math.max(0, this.saturation - 1);
            } else if (this.playerHunger > 0) {
                this.playerHunger = Math.max(0, this.playerHunger - 1);
                this.updateHungerBar();
            }
        }
        
        // Health regeneration when hunger is full
        if (this.playerHunger >= 90 && this.playerHealth < 100) {
            this.playerHealth = Math.min(100, this.playerHealth + delta * 2);
            this.updateHealthBar();
        }
        
        // Starvation damage when hunger is empty
        if (this.playerHunger <= 0) {
            this.hungerTimer += delta;
            if (this.hungerTimer >= 2) {
                this.hungerTimer = 0;
                this.takeDamage(1);
            }
        }
        
        // Can't sprint when hungry
        if (this.playerHunger < 30) {
            this.player.sprinting = false;
        }
    }
    
    updateHungerBar() {
        const hungers = document.querySelectorAll('.hunger');
        const fullHungers = Math.ceil(this.playerHunger / 10);
        hungers.forEach((hunger, i) => {
            if (i < fullHungers) {
                hunger.classList.remove('empty');
                hunger.classList.add('full');
            } else {
                hunger.classList.remove('full');
                hunger.classList.add('empty');
            }
        });
    }
    
    updateAirBubbles() {
        const airBar = document.getElementById('air-bar');
        const underwaterOverlay = document.getElementById('underwater-overlay');
        
        if (this.player.headUnderwater) {
            if (airBar) {
                airBar.style.display = 'flex';
                const bubbles = airBar.querySelectorAll('.bubble');
                const fullBubbles = Math.ceil(this.player.airSupply / 30); // 10 bubbles
                bubbles.forEach((bubble, i) => {
                    if (i < fullBubbles) {
                        bubble.classList.remove('empty');
                        bubble.classList.add('full');
                    } else {
                        bubble.classList.remove('full');
                        bubble.classList.add('empty');
                    }
                });
            }
            if (underwaterOverlay) {
                underwaterOverlay.style.opacity = '1';
            }
        } else {
            if (airBar) airBar.style.display = 'none';
            if (underwaterOverlay) underwaterOverlay.style.opacity = '0';
        }
    }
    
    tryEat() {
        const item = this.inventory.getSelectedItem();
        if (!item) return false;
        
        const foodProps = FoodProperties[item.type];
        if (!foodProps) return false;
        
        // Can only eat if hungry
        if (this.playerHunger >= 100) return false;
        
        // Consume food
        this.playerHunger = Math.min(100, this.playerHunger + foodProps.hunger * 10);
        this.saturation = Math.min(this.playerHunger, this.saturation + foodProps.saturation * 10);
        
        // Remove item from inventory
        this.inventory.removeSelectedItem(1);
        this.updateHungerBar();
        
        return true;
    }
    
    showDeathScreen() {
        // Drop all inventory items
        this.dropAllInventory();
        
        // Show score
        const scoreEl = document.getElementById('death-score');
        if (scoreEl) scoreEl.textContent = this.score;
        
        const deathScreen = document.getElementById('death-screen');
        if (deathScreen) {
            deathScreen.classList.add('visible');
            this.controls.unlock();
        }
    }
    
    dropAllInventory() {
        const pos = this.camera.position;
        
        // Drop hotbar items
        for (let i = 0; i < 9; i++) {
            const item = this.inventory.hotbar[i];
            if (item && item.count > 0) {
                const offsetX = (Math.random() - 0.5) * 2;
                const offsetZ = (Math.random() - 0.5) * 2;
                this.droppedItems.spawnItem(
                    pos.x + offsetX,
                    pos.y,
                    pos.z + offsetZ,
                    item.type,
                    item.count
                );
                this.inventory.hotbar[i] = null;
            }
        }
        
        // Drop inventory items
        for (let i = 0; i < 27; i++) {
            const item = this.inventory.slots[i];
            if (item && item.count > 0) {
                const offsetX = (Math.random() - 0.5) * 2;
                const offsetZ = (Math.random() - 0.5) * 2;
                this.droppedItems.spawnItem(
                    pos.x + offsetX,
                    pos.y,
                    pos.z + offsetZ,
                    item.type,
                    item.count
                );
                this.inventory.slots[i] = null;
            }
        }
        
        this.inventory.updateUI();
    }
    
    respawn() {
        this.playerHealth = 100;
        this.playerHunger = 100;
        this.saturation = 50;
        this.player.isFalling = false;
        this.player.airSupply = this.player.maxAirSupply;
        
        // Reset XP on death (like Minecraft)
        this.xp = 0;
        this.xpLevel = 0;
        this.score = 0;
        
        // Use bed spawn point if set, otherwise default
        let spawn;
        if (this.bedSpawnPoint) {
            spawn = this.bedSpawnPoint;
        } else {
            spawn = this.player.findSpawnPoint();
        }
        
        this.camera.position.set(spawn.x, spawn.y, spawn.z);
        this.player.velocity.set(0, 0, 0);
        this.updateHealthBar();
        this.updateHungerBar();
        this.updateXPBar();
        
        const deathScreen = document.getElementById('death-screen');
        if (deathScreen) {
            deathScreen.classList.remove('visible');
        }
    }
    
    tryAttackEntity() {
        // Check cooldown
        if (this.attackCooldown > 0) return;
        
        // Get damage based on held item
        const heldItem = this.inventory.getSelectedItem();
        const heldType = heldItem ? heldItem.type : null;
        const damage = getSwordDamage(heldType);
        
        // Attack cooldown - swords are faster
        const isSword = heldType && ToolProperties[heldType]?.type === 'sword';
        this.attackCooldown = isSword ? 0.4 : 0.5;
        
        const attackRange = isSword ? 3.5 : 3;
        const forward = new THREE.Vector3(0, 0, -1);
        forward.applyQuaternion(this.camera.quaternion);
        
        // Check zombies first
        for (const zombie of this.zombies.zombies) {
            const dx = zombie.mesh.position.x - this.camera.position.x;
            const dy = (zombie.mesh.position.y + 1) - this.camera.position.y;
            const dz = zombie.mesh.position.z - this.camera.position.z;
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            
            if (dist < attackRange) {
                const toZombie = new THREE.Vector3(dx, dy, dz).normalize();
                const dot = forward.dot(toZombie);
                
                if (dot > 0.5) {
                    const knockbackDir = { x: dx / dist, z: dz / dist };
                    const killed = this.zombies.damageZombie(zombie, damage, knockbackDir);
                    
                    if (killed) {
                        this.addXP(5);
                        this.score += 100;
                    }
                    return; // Hit something, stop
                }
            }
        }
        
        // Check animals
        for (const animal of this.animals.animals) {
            const dx = animal.mesh.position.x - this.camera.position.x;
            const dy = (animal.mesh.position.y + 0.5) - this.camera.position.y;
            const dz = animal.mesh.position.z - this.camera.position.z;
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            
            if (dist < attackRange) {
                const toAnimal = new THREE.Vector3(dx, dy, dz).normalize();
                const dot = forward.dot(toAnimal);
                
                if (dot > 0.5) {
                    const knockbackDir = { x: dx / dist, z: dz / dist };
                    const drops = this.animals.damageAnimal(animal, damage, knockbackDir);
                    
                    if (drops) {
                        // Animal died, spawn drops
                        for (const drop of drops) {
                            this.droppedItems.spawnItem(
                                animal.mesh.position.x,
                                animal.mesh.position.y + 0.5,
                                animal.mesh.position.z,
                                drop.type,
                                drop.count
                            );
                        }
                        this.addXP(3);
                        this.score += 50;
                    }
                    return; // Hit something, stop
                }
            }
        }
    }

    updateBlockBreaking(delta) {
        const progressContainer = document.getElementById('break-progress-container');
        const progressBar = document.getElementById('break-progress-bar');
        
        if (!this.mouseDown || this.mouseButton !== 0) {
            progressContainer.classList.remove('visible');
            progressBar.style.width = '0%';
            return;
        }

        const hit = this.getBlockHit();
        if (!hit) {
            this.blockBreaking.stopBreaking();
            progressContainer.classList.remove('visible');
            progressBar.style.width = '0%';
            return;
        }

        const bx = Math.floor(hit.point.x - hit.face.normal.x * 0.5);
        const by = Math.floor(hit.point.y - hit.face.normal.y * 0.5);
        const bz = Math.floor(hit.point.z - hit.face.normal.z * 0.5);
        
        const blockType = this.world.getBlock(bx, by, bz);
        // Can't break air, bedrock, water, or snow layers
        if (blockType === BlockTypes.AIR || blockType === BlockTypes.BEDROCK || 
            blockType === BlockTypes.WATER || blockType === BlockTypes.SNOW) {
            this.blockBreaking.stopBreaking();
            return;
        }

        // Get break time based on held tool
        const heldItem = this.inventory.getSelectedItem();
        const heldType = heldItem ? heldItem.type : null;
        const breakTime = getBreakTime(blockType, heldType);

        // Start or continue breaking
        this.blockBreaking.startBreaking(bx, by, bz, blockType, breakTime);
        const result = this.blockBreaking.updateBreaking(delta);

        // Update progress bar
        if (result.progress > 0) {
            progressContainer.classList.add('visible');
            progressBar.style.width = `${result.progress * 100}%`;
        }

        if (result.broken) {
            // Block was broken!
            progressContainer.classList.remove('visible');
            progressBar.style.width = '0%';
            
            const drop = this.world.removeBlock(result.x, result.y, result.z);
            // Drop is valid if it's a number > 0 (AIR is 0)
            if (drop !== null && drop !== undefined && drop > 0) {
                this.droppedItems.spawnItem(result.x, result.y, result.z, drop, 1);
            }
            
            // Create break particles
            this.createBreakParticles(result.x, result.y, result.z, blockType);
        }
    }

    createBreakParticles(x, y, z, blockType) {
        // Simple particle effect when block breaks
        const material = this.textureManager.getMaterial(blockType);
        const particleGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
        
        for (let i = 0; i < 8; i++) {
            const particle = new THREE.Mesh(particleGeo, material);
            particle.position.set(
                x + 0.5 + (Math.random() - 0.5) * 0.8,
                y + 0.5 + (Math.random() - 0.5) * 0.8,
                z + 0.5 + (Math.random() - 0.5) * 0.8
            );
            
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 3,
                Math.random() * 3 + 1,
                (Math.random() - 0.5) * 3
            );
            
            this.scene.add(particle);
            
            // Animate and remove particle
            const startTime = performance.now();
            const animateParticle = () => {
                const elapsed = (performance.now() - startTime) / 1000;
                if (elapsed > 0.5) {
                    this.scene.remove(particle);
                    return;
                }
                
                velocity.y -= 20 * 0.016;
                particle.position.add(velocity.clone().multiplyScalar(0.016));
                particle.rotation.x += 0.2;
                particle.rotation.y += 0.2;
                particle.scale.setScalar(1 - elapsed * 2);
                
                requestAnimationFrame(animateParticle);
            };
            animateParticle();
        }
    }

    updateBlockHighlight() {
        const hit = this.getBlockHit();
        if (hit) {
            const bx = Math.floor(hit.point.x - hit.face.normal.x * 0.5);
            const by = Math.floor(hit.point.y - hit.face.normal.y * 0.5);
            const bz = Math.floor(hit.point.z - hit.face.normal.z * 0.5);
            
            this.blockHighlight.position.set(bx + 0.5, by + 0.5, bz + 0.5);
            this.blockHighlight.visible = true;
        } else {
            this.blockHighlight.visible = false;
        }
    }
}

new MinecraftLite();
