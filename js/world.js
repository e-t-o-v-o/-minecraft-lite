import * as THREE from 'three';
import { BlockTypes, getBlockDrop } from './blocks.js';

export class World {
    constructor(scene, textureManager) {
        this.scene = scene;
        this.textureManager = textureManager;
        this.blocks = new Map();
        this.blockGeometry = new THREE.BoxGeometry(1, 1, 1);
        
        // Chunk-based world - generates infinitely but only renders nearby
        this.chunkSize = 16;
        this.renderDistance = 3; // Chunks to render around player
        this.generatedChunks = new Set(); // All chunks ever generated
        this.loadedChunks = new Set(); // Currently rendered chunks
        this.chunkMeshes = new Map(); // Mesh per chunk
        
        this.needsRebuild = false;
        this.playerChunkX = 0;
        this.playerChunkZ = 0;
        
        // Single instanced mesh per block type (for current view)
        this.instancedMeshes = new Map();
        
        this.seed = Math.floor(Math.random() * 1000000);
    }
    
    get worldSize() {
        // For compatibility - return approximate loaded area
        return this.chunkSize * this.renderDistance * 2;
    }
    
    // Seeded random for consistent terrain
    seededRandom(x, z) {
        const n = Math.sin(x * 12.9898 + z * 78.233 + this.seed) * 43758.5453;
        return n - Math.floor(n);
    }

    generate() {
        // Generate initial chunks around spawn (0,0)
        this.updateChunks(this.chunkSize * this.renderDistance, this.chunkSize * this.renderDistance);
    }
    
    // Biome types
    static BIOME = {
        PLAINS: 0,
        FOREST: 1,
        DESERT: 2,
        SNOW: 3,
        SWAMP: 4
    };
    
    getBiome(x, z) {
        // Large-scale noise for biome selection
        const biomeNoise = Math.sin(x * 0.005 + this.seed * 0.3) + Math.cos(z * 0.005 + this.seed * 0.7);
        const tempNoise = Math.sin(x * 0.003 + z * 0.002 + this.seed);
        
        if (tempNoise > 0.6) return World.BIOME.DESERT;
        if (tempNoise < -0.6) return World.BIOME.SNOW;
        if (biomeNoise > 0.5) return World.BIOME.FOREST;
        if (biomeNoise < -0.5) return World.BIOME.SWAMP;
        return World.BIOME.PLAINS;
    }
    
    generateChunk(chunkX, chunkZ) {
        const key = `${chunkX},${chunkZ}`;
        if (this.generatedChunks.has(key)) return;
        
        this.generatedChunks.add(key);
        
        const startX = chunkX * this.chunkSize;
        const startZ = chunkZ * this.chunkSize;
        const waterLevel = 8;
        
        for (let lx = 0; lx < this.chunkSize; lx++) {
            for (let lz = 0; lz < this.chunkSize; lz++) {
                const x = startX + lx;
                const z = startZ + lz;
                const height = this.getHeight(x, z);
                const biome = this.getBiome(x, z);
                
                // Bedrock
                this.setBlock(x, 0, z, BlockTypes.BEDROCK);
                
                // Stone with occasional ores
                for (let y = 1; y < height - 3; y++) {
                    let type = BlockTypes.STONE;
                    const r = this.seededRandom(x + y * 100, z);
                    if (y < 12 && r < 0.005) type = BlockTypes.DIAMOND_ORE;
                    else if (y < 20 && r < 0.01) type = BlockTypes.GOLD_ORE;
                    else if (y < 40 && r < 0.02) type = BlockTypes.IRON_ORE;
                    else if (r < 0.03) type = BlockTypes.COAL_ORE;
                    this.setBlock(x, y, z, type);
                }
                
                // Subsurface based on biome
                let subsurfaceType = BlockTypes.DIRT;
                if (biome === World.BIOME.DESERT) subsurfaceType = BlockTypes.SAND;
                else if (biome === World.BIOME.SNOW) subsurfaceType = BlockTypes.DIRT;
                
                for (let y = Math.max(1, height - 3); y < height; y++) {
                    this.setBlock(x, y, z, subsurfaceType);
                }
                
                // Surface based on biome
                let surfaceType = BlockTypes.GRASS;
                if (biome === World.BIOME.DESERT) surfaceType = BlockTypes.SAND;
                else if (height <= waterLevel) surfaceType = BlockTypes.SAND;
                
                this.setBlock(x, height, z, surfaceType);
                
                // Snow layer on top in snow biome (like Minecraft)
                if (biome === World.BIOME.SNOW && height > waterLevel) {
                    this.setBlock(x, height + 1, z, BlockTypes.SNOW);
                }
                
                // Fill water
                if (height < waterLevel) {
                    for (let y = height + 1; y <= waterLevel; y++) {
                        this.setBlock(x, y, z, BlockTypes.WATER);
                    }
                    // Ice in snow biome
                    if (biome === World.BIOME.SNOW) {
                        this.setBlock(x, waterLevel, z, BlockTypes.ICE);
                    }
                }
                
                // Biome-specific features
                const featureRand = this.seededRandom(x * 7, z * 13);
                const decorRand = this.seededRandom(x * 11, z * 17);
                
                if (height > waterLevel) {
                    if (biome === World.BIOME.FOREST) {
                        // Dense trees
                        if (featureRand < 0.025) {
                            this.generateTree(x, height + 1, z);
                        } else if (decorRand < 0.1) {
                            this.setBlock(x, height + 1, z, BlockTypes.TALL_GRASS);
                        } else if (decorRand < 0.12) {
                            this.setBlock(x, height + 1, z, decorRand < 0.11 ? BlockTypes.FLOWER_RED : BlockTypes.FLOWER_YELLOW);
                        }
                    } else if (biome === World.BIOME.PLAINS) {
                        // Sparse trees, flowers, grass
                        if (featureRand < 0.005) {
                            this.generateTree(x, height + 1, z);
                        } else if (decorRand < 0.15) {
                            this.setBlock(x, height + 1, z, BlockTypes.TALL_GRASS);
                        } else if (decorRand < 0.18) {
                            this.setBlock(x, height + 1, z, decorRand < 0.165 ? BlockTypes.FLOWER_YELLOW : BlockTypes.FLOWER_RED);
                        } else if (decorRand > 0.995) {
                            this.setBlock(x, height + 1, z, BlockTypes.PUMPKIN);
                        }
                    } else if (biome === World.BIOME.DESERT) {
                        // Cacti and dead bushes
                        if (featureRand < 0.003) {
                            this.generateCactus(x, height + 1, z);
                        } else if (decorRand < 0.02) {
                            this.setBlock(x, height + 1, z, BlockTypes.DEAD_BUSH);
                        }
                    } else if (biome === World.BIOME.SNOW) {
                        // Sparse trees with snow on top
                        if (featureRand < 0.008) {
                            this.generateSnowyTree(x, height + 2, z); // +2 because snow layer is at height+1
                        }
                    } else if (biome === World.BIOME.SWAMP) {
                        // Trees, mushrooms
                        if (featureRand < 0.012) {
                            this.generateTree(x, height + 1, z);
                        } else if (decorRand < 0.05) {
                            this.setBlock(x, height + 1, z, BlockTypes.TALL_GRASS);
                        } else if (decorRand < 0.06) {
                            this.setBlock(x, height + 1, z, decorRand < 0.055 ? BlockTypes.MUSHROOM_BROWN : BlockTypes.MUSHROOM_RED);
                        }
                    }
                    
                    // Sugar cane near water
                    if (height === waterLevel + 1 && decorRand < 0.05 && biome !== World.BIOME.DESERT && biome !== World.BIOME.SNOW) {
                        this.generateSugarCane(x, height + 1, z);
                    }
                }
                
                // Clay and gravel underwater
                if (height < waterLevel - 1) {
                    const underwaterRand = this.seededRandom(x * 23, z * 29);
                    if (underwaterRand < 0.1) {
                        this.setBlock(x, height, z, BlockTypes.CLAY);
                    } else if (underwaterRand < 0.2) {
                        this.setBlock(x, height, z, BlockTypes.GRAVEL);
                    }
                }
            }
        }
    }
    
    generateCactus(x, y, z) {
        const height = 1 + Math.floor(this.seededRandom(x * 3, z * 5) * 3);
        for (let i = 0; i < height; i++) {
            this.setBlock(x, y + i, z, BlockTypes.CACTUS);
        }
    }
    
    generateSugarCane(x, y, z) {
        const height = 1 + Math.floor(this.seededRandom(x * 4, z * 6) * 3);
        for (let i = 0; i < height; i++) {
            this.setBlock(x, y + i, z, BlockTypes.SUGAR_CANE);
        }
    }
    
    updateChunks(playerX, playerZ) {
        const newChunkX = Math.floor(playerX / this.chunkSize);
        const newChunkZ = Math.floor(playerZ / this.chunkSize);
        
        // Only rebuild if player moved to new chunk
        if (newChunkX === this.playerChunkX && newChunkZ === this.playerChunkZ && this.loadedChunks.size > 0) {
            return;
        }
        
        this.playerChunkX = newChunkX;
        this.playerChunkZ = newChunkZ;
        
        // Generate and load chunks around player
        const newLoaded = new Set();
        
        for (let cx = newChunkX - this.renderDistance; cx <= newChunkX + this.renderDistance; cx++) {
            for (let cz = newChunkZ - this.renderDistance; cz <= newChunkZ + this.renderDistance; cz++) {
                const key = `${cx},${cz}`;
                this.generateChunk(cx, cz);
                newLoaded.add(key);
            }
        }
        
        // Check if chunks changed
        let changed = newLoaded.size !== this.loadedChunks.size;
        if (!changed) {
            for (const key of newLoaded) {
                if (!this.loadedChunks.has(key)) {
                    changed = true;
                    break;
                }
            }
        }
        
        if (changed) {
            this.loadedChunks = newLoaded;
            this.buildMeshes();
        }
    }

    getHeight(x, z) {
        // Multi-octave noise for varied terrain
        let h = 12;
        h += Math.sin(x * 0.02 + this.seed) * 6;
        h += Math.cos(z * 0.02 + this.seed * 0.7) * 6;
        h += Math.sin((x + z) * 0.04) * 4;
        h += Math.sin(x * 0.1) * Math.cos(z * 0.1) * 2;
        return Math.floor(Math.max(5, Math.min(25, h)));
    }

    generateTree(x, y, z) {
        if (this.getBlock(x, y, z) !== BlockTypes.AIR) return;
        
        const trunkHeight = 4 + Math.floor(this.seededRandom(x, z) * 2);
        
        // Trunk
        for (let i = 0; i < trunkHeight; i++) {
            this.setBlock(x, y + i, z, BlockTypes.WOOD);
        }
        
        // Leaves
        const leafStart = trunkHeight - 2;
        for (let ly = leafStart; ly < trunkHeight + 2; ly++) {
            const r = ly < trunkHeight ? 2 : 1;
            for (let lx = -r; lx <= r; lx++) {
                for (let lz = -r; lz <= r; lz++) {
                    if (lx === 0 && lz === 0 && ly < trunkHeight) continue;
                    // Skip corners randomly for natural look
                    if (Math.abs(lx) === r && Math.abs(lz) === r && this.seededRandom(x + lx, z + lz) > 0.5) continue;
                    if (this.getBlock(x + lx, y + ly, z + lz) === BlockTypes.AIR) {
                        this.setBlock(x + lx, y + ly, z + lz, BlockTypes.LEAVES);
                    }
                }
            }
        }
    }
    
    generateSnowyTree(x, y, z) {
        // First remove the snow layer where tree will be
        this.setBlock(x, y - 1, z, BlockTypes.AIR);
        
        if (this.getBlock(x, y, z) !== BlockTypes.AIR && this.getBlock(x, y, z) !== BlockTypes.SNOW) return;
        
        const trunkHeight = 4 + Math.floor(this.seededRandom(x, z) * 2);
        
        // Trunk
        for (let i = 0; i < trunkHeight; i++) {
            this.setBlock(x, y + i, z, BlockTypes.WOOD);
        }
        
        // Leaves with snow on top
        const leafStart = trunkHeight - 2;
        for (let ly = leafStart; ly < trunkHeight + 2; ly++) {
            const r = ly < trunkHeight ? 2 : 1;
            for (let lx = -r; lx <= r; lx++) {
                for (let lz = -r; lz <= r; lz++) {
                    if (lx === 0 && lz === 0 && ly < trunkHeight) continue;
                    if (Math.abs(lx) === r && Math.abs(lz) === r && this.seededRandom(x + lx, z + lz) > 0.5) continue;
                    
                    const leafX = x + lx;
                    const leafY = y + ly;
                    const leafZ = z + lz;
                    
                    if (this.getBlock(leafX, leafY, leafZ) === BlockTypes.AIR) {
                        this.setBlock(leafX, leafY, leafZ, BlockTypes.LEAVES);
                        
                        // Add snow on top of exposed leaves
                        if (this.getBlock(leafX, leafY + 1, leafZ) === BlockTypes.AIR) {
                            // Only add snow on top layer leaves
                            if (ly >= trunkHeight || (Math.abs(lx) <= 1 && Math.abs(lz) <= 1)) {
                                this.setBlock(leafX, leafY + 1, leafZ, BlockTypes.SNOW);
                            }
                        }
                    }
                }
            }
        }
    }

    setBlock(x, y, z, type) {
        const key = `${x},${y},${z}`;
        if (type === BlockTypes.AIR) {
            this.blocks.delete(key);
        } else {
            this.blocks.set(key, type);
        }
    }

    getBlock(x, y, z) {
        return this.blocks.get(`${x},${y},${z}`) || BlockTypes.AIR;
    }

    isTransparent(type) {
        return type === BlockTypes.AIR || type === BlockTypes.WATER || 
               type === BlockTypes.LEAVES || type === BlockTypes.GLASS ||
               type === BlockTypes.TALL_GRASS || type === BlockTypes.FLOWER_RED ||
               type === BlockTypes.FLOWER_YELLOW || type === BlockTypes.DEAD_BUSH ||
               type === BlockTypes.SUGAR_CANE || type === BlockTypes.MUSHROOM_RED ||
               type === BlockTypes.MUSHROOM_BROWN || type === BlockTypes.SNOW;
    }
    
    isVisible(x, y, z) {
        const blockType = this.getBlock(x, y, z);
        
        // Water is only visible if next to air (not other water)
        if (blockType === BlockTypes.WATER) {
            return (
                this.getBlock(x+1, y, z) === BlockTypes.AIR ||
                this.getBlock(x-1, y, z) === BlockTypes.AIR ||
                this.getBlock(x, y+1, z) === BlockTypes.AIR ||
                this.getBlock(x, y-1, z) === BlockTypes.AIR ||
                this.getBlock(x, y, z+1) === BlockTypes.AIR ||
                this.getBlock(x, y, z-1) === BlockTypes.AIR
            );
        }
        
        return (
            this.isTransparent(this.getBlock(x+1, y, z)) ||
            this.isTransparent(this.getBlock(x-1, y, z)) ||
            this.isTransparent(this.getBlock(x, y+1, z)) ||
            this.isTransparent(this.getBlock(x, y-1, z)) ||
            this.isTransparent(this.getBlock(x, y, z+1)) ||
            this.isTransparent(this.getBlock(x, y, z-1))
        );
    }

    // Cross-shaped blocks (flowers, grass, etc)
    isCrossBlock(type) {
        return [
            BlockTypes.TALL_GRASS, BlockTypes.FLOWER_RED, BlockTypes.FLOWER_YELLOW,
            BlockTypes.DEAD_BUSH, BlockTypes.MUSHROOM_RED, BlockTypes.MUSHROOM_BROWN
        ].includes(type);
    }
    
    // Snow layer blocks (thin layer on top)
    isSnowLayer(type) {
        return type === BlockTypes.SNOW;
    }
    
    // Create snow layer geometry (thin slab)
    createSnowLayerGeometry() {
        if (this.snowLayerGeometry) return this.snowLayerGeometry;
        
        // Thin box for snow layer (2 pixels / 0.125 blocks tall)
        const geo = new THREE.BoxGeometry(1, 0.125, 1);
        // Shift down so it sits at bottom of block space
        geo.translate(0, -0.4375, 0);
        
        this.snowLayerGeometry = geo;
        return geo;
    }
    
    // Create cross geometry for plants
    createCrossGeometry() {
        if (this.crossGeometry) return this.crossGeometry;
        
        const geo = new THREE.BufferGeometry();
        
        // Two intersecting planes forming an X
        const vertices = new Float32Array([
            // Plane 1 (diagonal)
            -0.5, -0.5, -0.5,   0.5, -0.5, 0.5,   0.5, 0.5, 0.5,
            -0.5, -0.5, -0.5,   0.5, 0.5, 0.5,   -0.5, 0.5, -0.5,
            // Plane 1 back face
            0.5, -0.5, 0.5,   -0.5, -0.5, -0.5,   -0.5, 0.5, -0.5,
            0.5, -0.5, 0.5,   -0.5, 0.5, -0.5,   0.5, 0.5, 0.5,
            // Plane 2 (other diagonal)
            0.5, -0.5, -0.5,   -0.5, -0.5, 0.5,   -0.5, 0.5, 0.5,
            0.5, -0.5, -0.5,   -0.5, 0.5, 0.5,   0.5, 0.5, -0.5,
            // Plane 2 back face
            -0.5, -0.5, 0.5,   0.5, -0.5, -0.5,   0.5, 0.5, -0.5,
            -0.5, -0.5, 0.5,   0.5, 0.5, -0.5,   -0.5, 0.5, 0.5,
        ]);
        
        const uvs = new Float32Array([
            // Plane 1
            0, 0,   1, 0,   1, 1,
            0, 0,   1, 1,   0, 1,
            // Plane 1 back
            0, 0,   1, 0,   1, 1,
            0, 0,   1, 1,   0, 1,
            // Plane 2
            0, 0,   1, 0,   1, 1,
            0, 0,   1, 1,   0, 1,
            // Plane 2 back
            0, 0,   1, 0,   1, 1,
            0, 0,   1, 1,   0, 1,
        ]);
        
        geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        geo.computeVertexNormals();
        
        this.crossGeometry = geo;
        return geo;
    }
    
    // Create water surface geometry (just top face, slightly below block top)
    createWaterGeometry() {
        if (this.waterGeometry) return this.waterGeometry;
        
        const geo = new THREE.BufferGeometry();
        const y = 0.4; // Slightly below top of block (water level)
        
        const vertices = new Float32Array([
            -0.5, y, -0.5,   0.5, y, -0.5,   0.5, y, 0.5,
            -0.5, y, -0.5,   0.5, y, 0.5,   -0.5, y, 0.5,
        ]);
        
        const uvs = new Float32Array([
            0, 0,   1, 0,   1, 1,
            0, 0,   1, 1,   0, 1,
        ]);
        
        const normals = new Float32Array([
            0, 1, 0,   0, 1, 0,   0, 1, 0,
            0, 1, 0,   0, 1, 0,   0, 1, 0,
        ]);
        
        geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
        
        this.waterGeometry = geo;
        return geo;
    }
    
    buildMeshes() {
        // Remove old instanced meshes
        this.instancedMeshes.forEach((mesh) => {
            this.scene.remove(mesh);
            if (mesh.geometry) mesh.geometry.dispose();
        });
        this.instancedMeshes.clear();
        
        // Remove old cross meshes
        if (this.crossMeshes) {
            this.crossMeshes.forEach(mesh => {
                this.scene.remove(mesh);
            });
        }
        this.crossMeshes = [];
        
        // Remove old water mesh
        if (this.waterMesh) {
            this.scene.remove(this.waterMesh);
        }

        // Remove old snow layer mesh
        if (this.snowMesh) {
            this.scene.remove(this.snowMesh);
        }

        // Group visible blocks by type - only from loaded chunks
        const byType = new Map();
        const crossBlocks = new Map();
        const waterBlocks = [];
        const snowBlocks = [];
        
        for (const chunkKey of this.loadedChunks) {
            const [cx, cz] = chunkKey.split(',').map(Number);
            const startX = cx * this.chunkSize;
            const startZ = cz * this.chunkSize;
            
            for (let lx = 0; lx < this.chunkSize; lx++) {
                for (let lz = 0; lz < this.chunkSize; lz++) {
                    const x = startX + lx;
                    const z = startZ + lz;
                    
                    // Check all Y levels
                    for (let y = 0; y <= 64; y++) {
                        const type = this.getBlock(x, y, z);
                        if (type !== BlockTypes.AIR && this.isVisible(x, y, z)) {
                            if (type === BlockTypes.WATER) {
                                // Only add water surface if air above
                                if (this.getBlock(x, y + 1, z) === BlockTypes.AIR) {
                                    waterBlocks.push({ x, y, z });
                                }
                            } else if (this.isCrossBlock(type)) {
                                if (!crossBlocks.has(type)) crossBlocks.set(type, []);
                                crossBlocks.get(type).push({ x, y, z });
                            } else if (this.isSnowLayer(type)) {
                                snowBlocks.push({ x, y, z });
                            } else {
                                if (!byType.has(type)) byType.set(type, []);
                                byType.get(type).push({ x, y, z });
                            }
                        }
                    }
                }
            }
        }

        // Create ONE InstancedMesh per block type - this is the key optimization
        const dummy = new THREE.Object3D();
        
        byType.forEach((positions, type) => {
            if (positions.length === 0) return;
            
            const mat = this.textureManager.getMaterial(type);
            const instancedMesh = new THREE.InstancedMesh(
                this.blockGeometry,
                mat,
                positions.length
            );
            
            // Set position for each instance
            positions.forEach((p, i) => {
                dummy.position.set(p.x + 0.5, p.y + 0.5, p.z + 0.5);
                dummy.updateMatrix();
                instancedMesh.setMatrixAt(i, dummy.matrix);
            });
            
            instancedMesh.instanceMatrix.needsUpdate = true;
            instancedMesh.frustumCulled = false;
            this.scene.add(instancedMesh);
            this.instancedMeshes.set(type, instancedMesh);
        });
        
        // Create cross-shaped meshes for plants
        const crossGeo = this.createCrossGeometry();
        
        crossBlocks.forEach((positions, type) => {
            if (positions.length === 0) return;
            
            const mat = this.textureManager.getMaterial(type);
            const instancedMesh = new THREE.InstancedMesh(
                crossGeo,
                mat,
                positions.length
            );
            
            positions.forEach((p, i) => {
                dummy.position.set(p.x + 0.5, p.y + 0.5, p.z + 0.5);
                dummy.updateMatrix();
                instancedMesh.setMatrixAt(i, dummy.matrix);
            });
            
            instancedMesh.instanceMatrix.needsUpdate = true;
            instancedMesh.frustumCulled = false;
            this.scene.add(instancedMesh);
            this.crossMeshes.push(instancedMesh);
        });
        
        // Create water surface mesh (rendered last for transparency)
        if (waterBlocks.length > 0) {
            const waterGeo = this.createWaterGeometry();
            const waterMat = new THREE.MeshLambertMaterial({
                color: 0x3388dd,
                transparent: true,
                opacity: 0.6,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            
            const waterMesh = new THREE.InstancedMesh(
                waterGeo,
                waterMat,
                waterBlocks.length
            );
            
            waterBlocks.forEach((p, i) => {
                dummy.position.set(p.x + 0.5, p.y + 0.5, p.z + 0.5);
                dummy.updateMatrix();
                waterMesh.setMatrixAt(i, dummy.matrix);
            });
            
            waterMesh.instanceMatrix.needsUpdate = true;
            waterMesh.frustumCulled = false;
            waterMesh.renderOrder = 999; // Render water last
            this.scene.add(waterMesh);
            this.waterMesh = waterMesh;
        }
        
        // Create snow layer mesh
        if (snowBlocks.length > 0) {
            const snowGeo = this.createSnowLayerGeometry();
            const snowMat = this.textureManager.getMaterial(BlockTypes.SNOW);
            
            const snowMesh = new THREE.InstancedMesh(
                snowGeo,
                snowMat,
                snowBlocks.length
            );
            
            snowBlocks.forEach((p, i) => {
                dummy.position.set(p.x + 0.5, p.y + 0.5, p.z + 0.5);
                dummy.updateMatrix();
                snowMesh.setMatrixAt(i, dummy.matrix);
            });
            
            snowMesh.instanceMatrix.needsUpdate = true;
            snowMesh.frustumCulled = false;
            this.scene.add(snowMesh);
            this.snowMesh = snowMesh;
        }
    }
    
    // Custom raycast that doesn't need meshes - much faster!
    raycastBlock(origin, direction, maxDistance = 5) {
        // DDA algorithm for voxel raycast
        const step = new THREE.Vector3();
        const tMax = new THREE.Vector3();
        const tDelta = new THREE.Vector3();
        
        let x = Math.floor(origin.x);
        let y = Math.floor(origin.y);
        let z = Math.floor(origin.z);
        
        const stepX = direction.x >= 0 ? 1 : -1;
        const stepY = direction.y >= 0 ? 1 : -1;
        const stepZ = direction.z >= 0 ? 1 : -1;
        
        // Calculate tDelta - how far along ray to move for 1 unit in each axis
        tDelta.x = direction.x !== 0 ? Math.abs(1 / direction.x) : Infinity;
        tDelta.y = direction.y !== 0 ? Math.abs(1 / direction.y) : Infinity;
        tDelta.z = direction.z !== 0 ? Math.abs(1 / direction.z) : Infinity;
        
        // Calculate initial tMax
        if (direction.x >= 0) {
            tMax.x = ((x + 1) - origin.x) * tDelta.x;
        } else {
            tMax.x = (origin.x - x) * tDelta.x;
        }
        if (direction.y >= 0) {
            tMax.y = ((y + 1) - origin.y) * tDelta.y;
        } else {
            tMax.y = (origin.y - y) * tDelta.y;
        }
        if (direction.z >= 0) {
            tMax.z = ((z + 1) - origin.z) * tDelta.z;
        } else {
            tMax.z = (origin.z - z) * tDelta.z;
        }
        
        let lastFace = null;
        let distance = 0;
        
        while (distance < maxDistance) {
            // Check current block - skip water and snow layers (non-targetable)
            const block = this.getBlock(x, y, z);
            if (block !== BlockTypes.AIR && block !== BlockTypes.WATER && block !== BlockTypes.SNOW) {
                // Calculate hit point
                const point = new THREE.Vector3(
                    origin.x + direction.x * distance,
                    origin.y + direction.y * distance,
                    origin.z + direction.z * distance
                );
                
                // Calculate face normal based on which axis we entered from
                let normal = new THREE.Vector3(0, 0, 0);
                if (lastFace === 'x') normal.x = -stepX;
                else if (lastFace === 'y') normal.y = -stepY;
                else if (lastFace === 'z') normal.z = -stepZ;
                
                return {
                    blockPos: { x, y, z },
                    blockType: block,
                    point,
                    normal,
                    distance
                };
            }
            
            // Move to next voxel
            if (tMax.x < tMax.y && tMax.x < tMax.z) {
                distance = tMax.x;
                tMax.x += tDelta.x;
                x += stepX;
                lastFace = 'x';
            } else if (tMax.y < tMax.z) {
                distance = tMax.y;
                tMax.y += tDelta.y;
                y += stepY;
                lastFace = 'y';
            } else {
                distance = tMax.z;
                tMax.z += tDelta.z;
                z += stepZ;
                lastFace = 'z';
            }
        }
        
        return null;
    }

    removeBlock(x, y, z) {
        const type = this.getBlock(x, y, z);
        if (type === BlockTypes.AIR || type === BlockTypes.BEDROCK) return null;
        
        this.setBlock(x, y, z, BlockTypes.AIR);
        
        // Rebuild immediately for instant visual feedback
        this.buildMeshes();
        
        return getBlockDrop(type);
    }

    placeBlock(x, y, z, type) {
        if (this.getBlock(x, y, z) !== BlockTypes.AIR) return false;
        if (y < 0 || y > 64) return false;
        
        this.setBlock(x, y, z, type);
        
        // Rebuild immediately
        this.buildMeshes();
        
        return true;
    }
    
    // Call this periodically for chunk updates only
    rebuildIfNeeded() {
        if (this.needsRebuild && !this.rebuildScheduled) {
            this.rebuildScheduled = true;
            this.needsRebuild = false;
            
            setTimeout(() => {
                this.rebuildScheduled = false;
                this.buildMeshes();
            }, 100);
        }
    }

    getBlocksInBox(minX, minY, minZ, maxX, maxY, maxZ) {
        const result = [];
        for (let x = Math.floor(minX); x <= Math.floor(maxX); x++) {
            for (let y = Math.floor(minY); y <= Math.floor(maxY); y++) {
                for (let z = Math.floor(minZ); z <= Math.floor(maxZ); z++) {
                    if (this.getBlock(x, y, z) !== BlockTypes.AIR) {
                        result.push({ x, y, z });
                    }
                }
            }
        }
        return result;
    }
}
