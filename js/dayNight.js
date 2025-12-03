import * as THREE from 'three';

export class DayNightCycle {
    constructor(scene) {
        this.scene = scene;
        
        // Time settings (in seconds)
        this.dayLength = 360; // 6 minutes per full day
        this.time = 0.25; // Start at morning (0 = midnight, 0.5 = noon)
        
        // Lighting
        this.sunLight = null;
        this.ambientLight = null;
        
        // Sky colors
        this.daySkyTop = new THREE.Color(0x78a7ff);
        this.daySkyBottom = new THREE.Color(0x9dc4e0);
        this.nightSkyTop = new THREE.Color(0x0a0a20);
        this.nightSkyBottom = new THREE.Color(0x1a1a3a);
        this.sunsetSkyTop = new THREE.Color(0xff7744);
        this.sunsetSkyBottom = new THREE.Color(0xffaa66);
        
        // Fog colors
        this.dayFog = new THREE.Color(0x9dc4e0);
        this.nightFog = new THREE.Color(0x0a0a15);
        
        this.skyMaterial = null;
        this.clouds = [];
        
        this.setupLighting();
        this.createClouds();
    }
    
    setupLighting() {
        // Sun/moon directional light
        this.sunLight = new THREE.DirectionalLight(0xffffff, 1.0);
        this.sunLight.position.set(50, 100, 50);
        this.scene.add(this.sunLight);
        
        // Ambient light for shadows
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(this.ambientLight);
    }
    
    createClouds() {
        const cloudGeometry = new THREE.BoxGeometry(8, 1, 8);
        const cloudMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xffffff, 
            transparent: true, 
            opacity: 0.9 
        });
        
        // Create cloud clusters
        for (let i = 0; i < 20; i++) {
            const cloudGroup = new THREE.Group();
            
            // Each cloud is made of several boxes
            const numBoxes = 3 + Math.floor(Math.random() * 4);
            for (let j = 0; j < numBoxes; j++) {
                const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
                cloud.position.set(
                    (Math.random() - 0.5) * 12,
                    (Math.random() - 0.5) * 2,
                    (Math.random() - 0.5) * 12
                );
                cloud.scale.set(
                    0.5 + Math.random() * 0.5,
                    0.3 + Math.random() * 0.3,
                    0.5 + Math.random() * 0.5
                );
                cloudGroup.add(cloud);
            }
            
            // Position cloud cluster
            cloudGroup.position.set(
                (Math.random() - 0.5) * 200,
                50 + Math.random() * 10,
                (Math.random() - 0.5) * 200
            );
            
            cloudGroup.userData.speed = 0.5 + Math.random() * 0.5;
            cloudGroup.userData.startX = cloudGroup.position.x;
            
            this.scene.add(cloudGroup);
            this.clouds.push(cloudGroup);
        }
    }
    
    update(delta, playerPos) {
        // Advance time
        this.time += delta / this.dayLength;
        if (this.time >= 1) this.time -= 1;
        
        // Calculate sun angle (0 = midnight, 0.5 = noon)
        const sunAngle = this.time * Math.PI * 2;
        
        // Update sun position
        const sunDist = 100;
        this.sunLight.position.set(
            Math.sin(sunAngle) * sunDist,
            Math.cos(sunAngle) * sunDist,
            50
        );
        
        // Calculate light intensity based on time
        // Day: 0.25-0.75, Night: 0-0.25 and 0.75-1
        let sunIntensity, ambientIntensity;
        
        if (this.time > 0.25 && this.time < 0.75) {
            // Day time
            const dayProgress = (this.time - 0.25) / 0.5;
            const peakFactor = Math.sin(dayProgress * Math.PI);
            sunIntensity = 0.8 + peakFactor * 0.4;
            ambientIntensity = 0.4 + peakFactor * 0.2;
        } else {
            // Night time
            sunIntensity = 0.1;
            ambientIntensity = 0.15;
        }
        
        this.sunLight.intensity = sunIntensity;
        this.ambientLight.intensity = ambientIntensity;
        
        // Update sun color
        if (this.time > 0.2 && this.time < 0.3) {
            // Sunrise
            this.sunLight.color.setHex(0xffaa66);
        } else if (this.time > 0.7 && this.time < 0.8) {
            // Sunset
            this.sunLight.color.setHex(0xff7744);
        } else if (this.time > 0.25 && this.time < 0.75) {
            // Day
            this.sunLight.color.setHex(0xffffff);
        } else {
            // Night (moonlight)
            this.sunLight.color.setHex(0x8888ff);
        }
        
        // Update sky colors
        this.updateSkyColors();
        
        // Update fog
        this.updateFog();
        
        // Move clouds
        this.clouds.forEach(cloud => {
            cloud.position.x += cloud.userData.speed * delta;
            
            // Wrap around player
            if (cloud.position.x > playerPos.x + 150) {
                cloud.position.x = playerPos.x - 150;
            } else if (cloud.position.x < playerPos.x - 150) {
                cloud.position.x = playerPos.x + 150;
            }
            
            // Keep clouds centered on player Z
            if (cloud.position.z > playerPos.z + 150) {
                cloud.position.z = playerPos.z - 150;
            } else if (cloud.position.z < playerPos.z - 150) {
                cloud.position.z = playerPos.z + 150;
            }
        });
    }
    
    updateSkyColors() {
        if (!this.skyMaterial) return;
        
        let topColor, bottomColor;
        
        if (this.time > 0.3 && this.time < 0.7) {
            // Day
            topColor = this.daySkyTop;
            bottomColor = this.daySkyBottom;
        } else if (this.time > 0.8 || this.time < 0.2) {
            // Night
            topColor = this.nightSkyTop;
            bottomColor = this.nightSkyBottom;
        } else if (this.time >= 0.2 && this.time <= 0.3) {
            // Sunrise
            const t = (this.time - 0.2) / 0.1;
            topColor = this.nightSkyTop.clone().lerp(this.daySkyTop, t);
            bottomColor = this.sunsetSkyBottom.clone().lerp(this.daySkyBottom, t);
        } else {
            // Sunset
            const t = (this.time - 0.7) / 0.1;
            topColor = this.daySkyTop.clone().lerp(this.nightSkyTop, t);
            bottomColor = this.daySkyBottom.clone().lerp(this.sunsetSkyBottom, t);
        }
        
        this.skyMaterial.uniforms.topColor.value = topColor;
        this.skyMaterial.uniforms.bottomColor.value = bottomColor;
    }
    
    updateFog() {
        if (!this.scene.fog) return;
        
        if (this.time > 0.25 && this.time < 0.75) {
            this.scene.fog.color.copy(this.dayFog);
        } else {
            this.scene.fog.color.copy(this.nightFog);
        }
    }
    
    setSkyMaterial(material) {
        this.skyMaterial = material;
    }
    
    isNight() {
        return this.time < 0.25 || this.time > 0.75;
    }
    
    getTimeString() {
        const hours = Math.floor(this.time * 24);
        const minutes = Math.floor((this.time * 24 * 60) % 60);
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }
    
    getTimeOfDay() {
        if (this.time > 0.25 && this.time < 0.75) return 'Day';
        return 'Night';
    }
    
    skipToMorning() {
        // Skip to 6 AM (0.25)
        this.time = 0.25;
    }
}
