import { BlockTypes, BlockNames, CraftingRecipes } from './blocks.js';

let itemNameTimeout = null;

export class Inventory {
    constructor(textureManager) {
        this.textureManager = textureManager;
        
        // Storage - arrays of {type, count} or null
        this.hotbar = new Array(9).fill(null);
        this.slots = new Array(27).fill(null);
        this.craftingGrid = new Array(4).fill(null);
        
        this.selectedSlot = 0;
        this.isOpen = false;
        this.is3x3Crafting = false; // For workbench
        
        // Drag state
        this.heldItem = null;
        this.dragElement = null;
        
        // Starting items - enough to get started
        this.hotbar[0] = { type: BlockTypes.WOODEN_PICKAXE, count: 1 };
        this.hotbar[1] = { type: BlockTypes.WOODEN_SWORD, count: 1 };
        this.hotbar[2] = { type: BlockTypes.TORCH, count: 8 };
        this.hotbar[3] = { type: BlockTypes.PLANKS, count: 16 };
        this.hotbar[4] = { type: BlockTypes.COBBLESTONE, count: 32 };
        this.hotbar[5] = { type: BlockTypes.DIRT, count: 32 };
        
        this.createUI();
    }
    
    createUI() {
        // Create drag element for held items
        this.dragElement = document.createElement('div');
        this.dragElement.id = 'drag-item';
        this.dragElement.style.cssText = 'position:fixed;pointer-events:none;z-index:10000;display:none;width:40px;height:40px;';
        document.body.appendChild(this.dragElement);
        
        document.addEventListener('mousemove', (e) => {
            if (this.heldItem) {
                this.dragElement.style.left = (e.clientX - 20) + 'px';
                this.dragElement.style.top = (e.clientY - 20) + 'px';
            }
        });
        
        // Setup hotbar
        const hotbar = document.getElementById('hotbar');
        hotbar.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            const slot = document.createElement('div');
            slot.className = 'hotbar-slot' + (i === 0 ? ' selected' : '');
            slot.addEventListener('mousedown', (e) => {
                if (this.isOpen) {
                    e.preventDefault();
                    this.handleSlotClick('hotbar', i, e.button === 2);
                }
            });
            slot.addEventListener('contextmenu', e => e.preventDefault());
            hotbar.appendChild(slot);
        }
        
        // Setup inventory grid
        const invGrid = document.getElementById('inventory-grid');
        invGrid.innerHTML = '';
        for (let i = 0; i < 27; i++) {
            const slot = document.createElement('div');
            slot.className = 'inv-slot';
            slot.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.handleSlotClick('inventory', i, e.button === 2);
            });
            slot.addEventListener('contextmenu', e => e.preventDefault());
            invGrid.appendChild(slot);
        }
        
        // Setup crafting grid
        const craftGrid = document.getElementById('crafting-grid');
        craftGrid.innerHTML = '';
        for (let i = 0; i < 4; i++) {
            const slot = document.createElement('div');
            slot.className = 'craft-slot';
            slot.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.handleSlotClick('craft', i, e.button === 2);
            });
            slot.addEventListener('contextmenu', e => e.preventDefault());
            craftGrid.appendChild(slot);
        }
        
        // Craft result
        document.getElementById('craft-result').addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.craftItem();
        });
        document.getElementById('craft-result').addEventListener('contextmenu', e => e.preventDefault());
        
        // Inventory hotbar
        const invHotbar = document.getElementById('inventory-hotbar');
        invHotbar.innerHTML = '';
        for (let i = 0; i < 9; i++) {
            const slot = document.createElement('div');
            slot.className = 'inv-slot';
            slot.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.handleSlotClick('hotbar', i, e.button === 2);
            });
            slot.addEventListener('contextmenu', e => e.preventDefault());
            invHotbar.appendChild(slot);
        }
        
        // Add recipe book
        this.createRecipeBook();
        
        this.updateUI();
    }
    
    createRecipeBook() {
        const panel = document.getElementById('inventory-panel');
        
        // Recipe button
        const btn = document.createElement('button');
        btn.textContent = '📖 Recipes';
        btn.style.cssText = 'margin-top:10px;padding:8px 16px;font-size:14px;cursor:pointer;background:#8b8b8b;border:2px outset #aaa;';
        btn.addEventListener('click', () => {
            const book = document.getElementById('recipe-book');
            book.style.display = book.style.display === 'none' ? 'block' : 'none';
        });
        panel.appendChild(btn);
        
        // Recipe book panel
        const book = document.createElement('div');
        book.id = 'recipe-book';
        book.style.cssText = 'display:none;margin-top:10px;padding:10px;background:#aaa;border:2px solid #555;max-height:200px;overflow-y:auto;';
        
        book.innerHTML = '<strong>Crafting Recipes:</strong><br><br>';
        
        CraftingRecipes.forEach(recipe => {
            const div = document.createElement('div');
            div.style.cssText = 'margin-bottom:8px;padding:5px;background:#999;border:1px solid #666;';
            
            let patternStr = '';
            for (let y = 0; y < recipe.pattern.length; y++) {
                for (let x = 0; x < recipe.pattern[y].length; x++) {
                    const type = recipe.pattern[y][x];
                    patternStr += type ? (BlockNames[type] || '?').substring(0, 3) : '___';
                    patternStr += ' ';
                }
                patternStr += '<br>';
            }
            
            div.innerHTML = `<b>${recipe.name}</b> (x${recipe.result.count})<br><span style="font-family:monospace;font-size:11px;">${patternStr}</span>`;
            book.appendChild(div);
        });
        
        panel.appendChild(book);
    }
    
    // Get/Set slot helpers
    getSlot(type, index) {
        if (type === 'hotbar') return this.hotbar[index];
        if (type === 'inventory') return this.slots[index];
        if (type === 'craft') return this.craftingGrid[index];
        return null;
    }
    
    setSlot(type, index, value) {
        if (type === 'hotbar') this.hotbar[index] = value;
        else if (type === 'inventory') this.slots[index] = value;
        else if (type === 'craft') this.craftingGrid[index] = value;
    }
    
    // Handle clicking on a slot
    handleSlotClick(slotType, index, rightClick) {
        const slot = this.getSlot(slotType, index);
        
        if (rightClick) {
            if (this.heldItem) {
                // Place one item
                if (!slot) {
                    this.setSlot(slotType, index, { type: this.heldItem.type, count: 1 });
                    this.heldItem.count--;
                    if (this.heldItem.count <= 0) this.heldItem = null;
                } else if (slot.type === this.heldItem.type && slot.count < 64) {
                    slot.count++;
                    this.heldItem.count--;
                    if (this.heldItem.count <= 0) this.heldItem = null;
                }
            } else if (slot && slot.count > 0) {
                // Pick up half
                const half = Math.ceil(slot.count / 2);
                this.heldItem = { type: slot.type, count: half };
                slot.count -= half;
                if (slot.count <= 0) this.setSlot(slotType, index, null);
            }
        } else {
            if (this.heldItem) {
                if (!slot) {
                    // Place all
                    this.setSlot(slotType, index, { type: this.heldItem.type, count: this.heldItem.count });
                    this.heldItem = null;
                } else if (slot.type === this.heldItem.type) {
                    // Stack
                    const space = 64 - slot.count;
                    const toAdd = Math.min(space, this.heldItem.count);
                    slot.count += toAdd;
                    this.heldItem.count -= toAdd;
                    if (this.heldItem.count <= 0) this.heldItem = null;
                } else {
                    // Swap
                    const temp = { type: slot.type, count: slot.count };
                    this.setSlot(slotType, index, { type: this.heldItem.type, count: this.heldItem.count });
                    this.heldItem = temp;
                }
            } else if (slot && slot.count > 0) {
                // Pick up all
                this.heldItem = { type: slot.type, count: slot.count };
                this.setSlot(slotType, index, null);
            }
        }
        
        this.updateDragVisual();
        this.updateUI();
    }
    
    updateDragVisual() {
        this.dragElement.innerHTML = '';
        if (this.heldItem && this.heldItem.count > 0) {
            const canvas = this.textureManager.getIconCanvas(this.heldItem.type);
            if (canvas) {
                const clone = document.createElement('canvas');
                clone.width = 32;
                clone.height = 32;
                clone.getContext('2d').drawImage(canvas, 0, 0);
                clone.style.cssText = 'width:40px;height:40px;image-rendering:pixelated;';
                this.dragElement.appendChild(clone);
            }
            const countEl = document.createElement('span');
            countEl.style.cssText = 'position:absolute;bottom:2px;right:4px;color:white;font-size:14px;font-weight:bold;text-shadow:1px 1px 0 #000;';
            countEl.textContent = this.heldItem.count;
            this.dragElement.appendChild(countEl);
            this.dragElement.style.display = 'block';
        } else {
            this.dragElement.style.display = 'none';
            this.heldItem = null;
        }
    }
    
    // Render a single slot
    renderSlot(element, item) {
        element.innerHTML = '';
        if (item && item.count > 0) {
            const canvas = this.textureManager.getIconCanvas(item.type);
            if (canvas) {
                const clone = document.createElement('canvas');
                clone.width = 32;
                clone.height = 32;
                clone.getContext('2d').drawImage(canvas, 0, 0);
                clone.style.cssText = 'width:32px;height:32px;image-rendering:pixelated;';
                element.appendChild(clone);
            }
            const countEl = document.createElement('span');
            countEl.className = 'slot-count';
            countEl.textContent = item.count;
            element.appendChild(countEl);
            element.title = BlockNames[item.type] + ' (' + item.count + ')';
        } else {
            element.title = '';
        }
    }
    
    updateUI() {
        // Main hotbar
        const hotbarSlots = document.querySelectorAll('#hotbar .hotbar-slot');
        hotbarSlots.forEach((slot, i) => {
            slot.className = 'hotbar-slot' + (i === this.selectedSlot ? ' selected' : '');
            this.renderSlot(slot, this.hotbar[i]);
        });
        
        // Crafting grid
        const craftSlots = document.querySelectorAll('#crafting-grid .craft-slot');
        craftSlots.forEach((slot, i) => {
            this.renderSlot(slot, this.craftingGrid[i]);
        });
        
        // Craft result
        const resultSlot = document.getElementById('craft-result');
        const result = this.getCraftingResult();
        if (result) {
            this.renderSlot(resultSlot, result);
        } else {
            resultSlot.innerHTML = '';
            resultSlot.title = '';
        }
        
        // Inventory grid
        const invSlots = document.querySelectorAll('#inventory-grid .inv-slot');
        invSlots.forEach((slot, i) => {
            this.renderSlot(slot, this.slots[i]);
        });
        
        // Inventory hotbar
        const invHotbarSlots = document.querySelectorAll('#inventory-hotbar .inv-slot');
        invHotbarSlots.forEach((slot, i) => {
            this.renderSlot(slot, this.hotbar[i]);
        });
    }
    
    // Crafting
    getCraftingResult() {
        for (const recipe of CraftingRecipes) {
            if (this.matchesRecipe(recipe.pattern)) {
                return { type: recipe.result.type, count: recipe.result.count };
            }
        }
        return null;
    }
    
    matchesRecipe(pattern) {
        const grid = [
            [this.craftingGrid[0]?.type || 0, this.craftingGrid[1]?.type || 0],
            [this.craftingGrid[2]?.type || 0, this.craftingGrid[3]?.type || 0]
        ];
        
        const pH = pattern.length;
        const pW = pattern[0].length;
        
        for (let oy = 0; oy <= 2 - pH; oy++) {
            for (let ox = 0; ox <= 2 - pW; ox++) {
                let match = true;
                for (let y = 0; y < 2; y++) {
                    for (let x = 0; x < 2; x++) {
                        const py = y - oy;
                        const px = x - ox;
                        let expected = 0;
                        if (py >= 0 && py < pH && px >= 0 && px < pW) {
                            expected = pattern[py][px] || 0;
                        }
                        if (grid[y][x] !== expected) {
                            match = false;
                            break;
                        }
                    }
                    if (!match) break;
                }
                if (match) return true;
            }
        }
        return false;
    }
    
    craftItem() {
        const result = this.getCraftingResult();
        if (!result) return;
        
        // Check if we can pick up
        if (this.heldItem) {
            if (this.heldItem.type !== result.type) return;
            if (this.heldItem.count + result.count > 64) return;
            this.heldItem.count += result.count;
        } else {
            this.heldItem = { type: result.type, count: result.count };
        }
        
        // Consume ingredients
        for (let i = 0; i < 4; i++) {
            if (this.craftingGrid[i]) {
                this.craftingGrid[i].count--;
                if (this.craftingGrid[i].count <= 0) {
                    this.craftingGrid[i] = null;
                }
            }
        }
        
        this.updateDragVisual();
        this.updateUI();
    }
    
    // Hotbar selection
    selectSlot(slot) {
        this.selectedSlot = Math.max(0, Math.min(8, slot));
        this.updateUI();
        this.showSelectedItemName();
    }
    
    showSelectedItemName() {
        const item = this.hotbar[this.selectedSlot];
        const nameEl = document.getElementById('selected-item-name');
        if (item && item.count > 0) {
            nameEl.textContent = BlockNames[item.type] || 'Unknown';
            nameEl.classList.add('visible');
            if (itemNameTimeout) clearTimeout(itemNameTimeout);
            itemNameTimeout = setTimeout(() => nameEl.classList.remove('visible'), 2000);
        } else {
            nameEl.classList.remove('visible');
        }
    }
    
    getSelectedItem() {
        return this.hotbar[this.selectedSlot];
    }
    
    // Add items to inventory
    addItem(type, count) {
        if (type === BlockTypes.AIR || type === undefined || type === null) {
            return false;
        }
        if (!count || count <= 0) {
            return false;
        }
        
        let remaining = count;
        
        // Stack with existing in hotbar
        for (let i = 0; i < 9 && remaining > 0; i++) {
            if (this.hotbar[i] && this.hotbar[i].type === type && this.hotbar[i].count < 64) {
                const add = Math.min(remaining, 64 - this.hotbar[i].count);
                this.hotbar[i].count += add;
                remaining -= add;
            }
        }
        
        // Stack with existing in inventory
        for (let i = 0; i < 27 && remaining > 0; i++) {
            if (this.slots[i] && this.slots[i].type === type && this.slots[i].count < 64) {
                const add = Math.min(remaining, 64 - this.slots[i].count);
                this.slots[i].count += add;
                remaining -= add;
            }
        }
        
        // New hotbar slot
        for (let i = 0; i < 9 && remaining > 0; i++) {
            if (!this.hotbar[i]) {
                const add = Math.min(remaining, 64);
                this.hotbar[i] = { type: type, count: add };
                remaining -= add;
            }
        }
        
        // New inventory slot
        for (let i = 0; i < 27 && remaining > 0; i++) {
            if (!this.slots[i]) {
                const add = Math.min(remaining, 64);
                this.slots[i] = { type: type, count: add };
                remaining -= add;
            }
        }
        
        this.updateUI();
        return remaining < count;
    }
    
    removeItem(slot, count) {
        if (this.hotbar[slot] && this.hotbar[slot].count > 0) {
            this.hotbar[slot].count -= count;
            if (this.hotbar[slot].count <= 0) {
                this.hotbar[slot] = null;
            }
            this.updateUI();
            return true;
        }
        return false;
    }
    
    removeSelectedItem(count) {
        return this.removeItem(this.selectedSlot, count);
    }
    
    toggle() {
        this.isOpen = !this.isOpen;
        document.getElementById('inventory').classList.toggle('hidden', !this.isOpen);
        
        if (!this.isOpen) {
            // Return held item
            if (this.heldItem) {
                this.addItem(this.heldItem.type, this.heldItem.count);
                this.heldItem = null;
                this.updateDragVisual();
            }
            // Return crafting items
            for (let i = 0; i < 4; i++) {
                if (this.craftingGrid[i]) {
                    this.addItem(this.craftingGrid[i].type, this.craftingGrid[i].count);
                    this.craftingGrid[i] = null;
                }
            }
            // Hide recipe book
            const book = document.getElementById('recipe-book');
            if (book) book.style.display = 'none';
        }
        
        this.updateUI();
    }
}
