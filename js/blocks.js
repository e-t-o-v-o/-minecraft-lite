export const BlockTypes = {
    AIR: 0,
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    COBBLESTONE: 4,
    WOOD: 5,
    PLANKS: 6,
    LEAVES: 7,
    SAND: 8,
    COAL_ORE: 9,
    IRON_ORE: 10,
    GOLD_ORE: 11,
    DIAMOND_ORE: 12,
    BEDROCK: 13,
    GLASS: 14,
    BRICK: 15,
    CRAFTING_TABLE: 16,
    WATER: 17,
    TORCH: 18,
    COAL: 19,
    STICK: 20,
    IRON_INGOT: 21,
    GOLD_INGOT: 22,
    DIAMOND: 23,
    // Tools
    WOODEN_SWORD: 24,
    STONE_SWORD: 25,
    IRON_SWORD: 26,
    DIAMOND_SWORD: 27,
    WOODEN_PICKAXE: 28,
    STONE_PICKAXE: 29,
    IRON_PICKAXE: 30,
    DIAMOND_PICKAXE: 31,
    WOODEN_AXE: 32,
    STONE_AXE: 33,
    IRON_AXE: 34,
    DIAMOND_AXE: 35,
    WOODEN_SHOVEL: 36,
    STONE_SHOVEL: 37,
    IRON_SHOVEL: 38,
    DIAMOND_SHOVEL: 39,
    // Food
    RAW_PORK: 40,
    COOKED_PORK: 41,
    RAW_BEEF: 42,
    COOKED_BEEF: 43,
    RAW_CHICKEN: 44,
    COOKED_CHICKEN: 45,
    RAW_MUTTON: 46,
    COOKED_MUTTON: 47,
    APPLE: 48,
    BREAD: 49,
    // New blocks
    WOOL: 50,
    BED: 51,
    CHEST: 52,
    SNOW: 53,
    ICE: 54,
    CACTUS: 55,
    DEAD_BUSH: 56,
    TALL_GRASS: 57,
    FLOWER_RED: 58,
    FLOWER_YELLOW: 59,
    MUSHROOM_RED: 60,
    MUSHROOM_BROWN: 61,
    PUMPKIN: 62,
    GRAVEL: 63,
    CLAY: 64,
    SUGAR_CANE: 65,
    LEATHER: 66,
    FEATHER: 67,
    STRING: 68
};

// Item categories
export const ItemCategory = {
    BLOCK: 'block',
    TOOL: 'tool',
    MATERIAL: 'material',
    FOOD: 'food'
};

// Get item category
export function getItemCategory(type) {
    if (type >= BlockTypes.WOODEN_SWORD && type <= BlockTypes.DIAMOND_SHOVEL) return ItemCategory.TOOL;
    if (type >= BlockTypes.RAW_PORK && type <= BlockTypes.BREAD) return ItemCategory.FOOD;
    if (type === BlockTypes.COAL || type === BlockTypes.STICK || 
        type === BlockTypes.IRON_INGOT || type === BlockTypes.GOLD_INGOT || 
        type === BlockTypes.DIAMOND || type === BlockTypes.LEATHER ||
        type === BlockTypes.FEATHER || type === BlockTypes.STRING) return ItemCategory.MATERIAL;
    return ItemCategory.BLOCK;
}

// Food properties (hunger restored, saturation)
export const FoodProperties = {
    [BlockTypes.RAW_PORK]: { hunger: 3, saturation: 1.8 },
    [BlockTypes.COOKED_PORK]: { hunger: 8, saturation: 12.8 },
    [BlockTypes.RAW_BEEF]: { hunger: 3, saturation: 1.8 },
    [BlockTypes.COOKED_BEEF]: { hunger: 8, saturation: 12.8 },
    [BlockTypes.RAW_CHICKEN]: { hunger: 2, saturation: 1.2 },
    [BlockTypes.COOKED_CHICKEN]: { hunger: 6, saturation: 7.2 },
    [BlockTypes.RAW_MUTTON]: { hunger: 2, saturation: 1.2 },
    [BlockTypes.COOKED_MUTTON]: { hunger: 6, saturation: 9.6 },
    [BlockTypes.APPLE]: { hunger: 4, saturation: 2.4 },
    [BlockTypes.BREAD]: { hunger: 5, saturation: 6 }
};

// Tool properties
export const ToolProperties = {
    [BlockTypes.WOODEN_SWORD]: { type: 'sword', material: 'wood', damage: 4, durability: 60 },
    [BlockTypes.STONE_SWORD]: { type: 'sword', material: 'stone', damage: 5, durability: 132 },
    [BlockTypes.IRON_SWORD]: { type: 'sword', material: 'iron', damage: 6, durability: 251 },
    [BlockTypes.DIAMOND_SWORD]: { type: 'sword', material: 'diamond', damage: 7, durability: 1562 },
    [BlockTypes.WOODEN_PICKAXE]: { type: 'pickaxe', material: 'wood', speed: 2, durability: 60 },
    [BlockTypes.STONE_PICKAXE]: { type: 'pickaxe', material: 'stone', speed: 4, durability: 132 },
    [BlockTypes.IRON_PICKAXE]: { type: 'pickaxe', material: 'iron', speed: 6, durability: 251 },
    [BlockTypes.DIAMOND_PICKAXE]: { type: 'pickaxe', material: 'diamond', speed: 8, durability: 1562 },
    [BlockTypes.WOODEN_AXE]: { type: 'axe', material: 'wood', speed: 2, durability: 60 },
    [BlockTypes.STONE_AXE]: { type: 'axe', material: 'stone', speed: 4, durability: 132 },
    [BlockTypes.IRON_AXE]: { type: 'axe', material: 'iron', speed: 6, durability: 251 },
    [BlockTypes.DIAMOND_AXE]: { type: 'axe', material: 'diamond', speed: 8, durability: 1562 },
    [BlockTypes.WOODEN_SHOVEL]: { type: 'shovel', material: 'wood', speed: 2, durability: 60 },
    [BlockTypes.STONE_SHOVEL]: { type: 'shovel', material: 'stone', speed: 4, durability: 132 },
    [BlockTypes.IRON_SHOVEL]: { type: 'shovel', material: 'iron', speed: 6, durability: 251 },
    [BlockTypes.DIAMOND_SHOVEL]: { type: 'shovel', material: 'diamond', speed: 8, durability: 1562 }
};

// Tool types (legacy, kept for compatibility)
export const ToolTypes = {
    HAND: 0,
    WOODEN_PICKAXE: 1,
    STONE_PICKAXE: 2,
    WOODEN_AXE: 3,
    STONE_AXE: 4,
    WOODEN_SHOVEL: 5,
    STONE_SHOVEL: 6
};

// Block hardness (time in seconds to break with hand - scaled for fun gameplay)
export const BlockHardness = {
    [BlockTypes.GRASS]: 0.4,
    [BlockTypes.DIRT]: 0.35,
    [BlockTypes.STONE]: 2.5,
    [BlockTypes.COBBLESTONE]: 2.0,
    [BlockTypes.WOOD]: 1.5,
    [BlockTypes.PLANKS]: 1.0,
    [BlockTypes.LEAVES]: 0.15,
    [BlockTypes.SAND]: 0.35,
    [BlockTypes.COAL_ORE]: 2.5,
    [BlockTypes.IRON_ORE]: 3.0,
    [BlockTypes.GOLD_ORE]: 3.0,
    [BlockTypes.DIAMOND_ORE]: 3.5,
    [BlockTypes.BEDROCK]: Infinity,
    [BlockTypes.GLASS]: 0.2,
    [BlockTypes.BRICK]: 2.0,
    [BlockTypes.CRAFTING_TABLE]: 1.2
};

// Best tool for each block type
export const BlockBestTool = {
    [BlockTypes.GRASS]: 'shovel',
    [BlockTypes.DIRT]: 'shovel',
    [BlockTypes.STONE]: 'pickaxe',
    [BlockTypes.COBBLESTONE]: 'pickaxe',
    [BlockTypes.WOOD]: 'axe',
    [BlockTypes.PLANKS]: 'axe',
    [BlockTypes.LEAVES]: 'shears',
    [BlockTypes.SAND]: 'shovel',
    [BlockTypes.COAL_ORE]: 'pickaxe',
    [BlockTypes.IRON_ORE]: 'pickaxe',
    [BlockTypes.GOLD_ORE]: 'pickaxe',
    [BlockTypes.DIAMOND_ORE]: 'pickaxe',
    [BlockTypes.BRICK]: 'pickaxe',
    [BlockTypes.CRAFTING_TABLE]: 'axe'
};

// Get break time for a block (returns seconds)
export function getBreakTime(blockType, heldItemType = null) {
    const baseTime = BlockHardness[blockType] || 1.0;
    if (baseTime === Infinity) return Infinity;
    
    // Check if holding a tool
    const toolProps = heldItemType ? ToolProperties[heldItemType] : null;
    if (!toolProps) return baseTime; // Hand speed
    
    const bestTool = BlockBestTool[blockType];
    
    // Check if tool matches block's best tool
    if (toolProps.type === bestTool) {
        // Tool speed multiplier based on material
        const speedMultiplier = toolProps.speed || 1;
        return baseTime / speedMultiplier;
    }
    
    // Wrong tool type - no bonus
    return baseTime;
}

// Get sword damage
export function getSwordDamage(itemType) {
    const props = ToolProperties[itemType];
    if (props && props.type === 'sword') {
        return props.damage;
    }
    return 1; // Fist damage
}

export const BlockNames = {
    [BlockTypes.GRASS]: 'Grass',
    [BlockTypes.DIRT]: 'Dirt',
    [BlockTypes.STONE]: 'Stone',
    [BlockTypes.COBBLESTONE]: 'Cobblestone',
    [BlockTypes.WOOD]: 'Oak Log',
    [BlockTypes.PLANKS]: 'Oak Planks',
    [BlockTypes.LEAVES]: 'Leaves',
    [BlockTypes.SAND]: 'Sand',
    [BlockTypes.COAL_ORE]: 'Coal Ore',
    [BlockTypes.IRON_ORE]: 'Iron Ore',
    [BlockTypes.GOLD_ORE]: 'Gold Ore',
    [BlockTypes.DIAMOND_ORE]: 'Diamond Ore',
    [BlockTypes.BEDROCK]: 'Bedrock',
    [BlockTypes.GLASS]: 'Glass',
    [BlockTypes.BRICK]: 'Bricks',
    [BlockTypes.CRAFTING_TABLE]: 'Crafting Table',
    [BlockTypes.TORCH]: 'Torch',
    [BlockTypes.COAL]: 'Coal',
    [BlockTypes.STICK]: 'Stick',
    [BlockTypes.IRON_INGOT]: 'Iron Ingot',
    [BlockTypes.GOLD_INGOT]: 'Gold Ingot',
    [BlockTypes.DIAMOND]: 'Diamond',
    // Tools
    [BlockTypes.WOODEN_SWORD]: 'Wooden Sword',
    [BlockTypes.STONE_SWORD]: 'Stone Sword',
    [BlockTypes.IRON_SWORD]: 'Iron Sword',
    [BlockTypes.DIAMOND_SWORD]: 'Diamond Sword',
    [BlockTypes.WOODEN_PICKAXE]: 'Wooden Pickaxe',
    [BlockTypes.STONE_PICKAXE]: 'Stone Pickaxe',
    [BlockTypes.IRON_PICKAXE]: 'Iron Pickaxe',
    [BlockTypes.DIAMOND_PICKAXE]: 'Diamond Pickaxe',
    [BlockTypes.WOODEN_AXE]: 'Wooden Axe',
    [BlockTypes.STONE_AXE]: 'Stone Axe',
    [BlockTypes.IRON_AXE]: 'Iron Axe',
    [BlockTypes.DIAMOND_AXE]: 'Diamond Axe',
    [BlockTypes.WOODEN_SHOVEL]: 'Wooden Shovel',
    [BlockTypes.STONE_SHOVEL]: 'Stone Shovel',
    [BlockTypes.IRON_SHOVEL]: 'Iron Shovel',
    [BlockTypes.DIAMOND_SHOVEL]: 'Diamond Shovel',
    // Food
    [BlockTypes.RAW_PORK]: 'Raw Porkchop',
    [BlockTypes.COOKED_PORK]: 'Cooked Porkchop',
    [BlockTypes.RAW_BEEF]: 'Raw Beef',
    [BlockTypes.COOKED_BEEF]: 'Steak',
    [BlockTypes.RAW_CHICKEN]: 'Raw Chicken',
    [BlockTypes.COOKED_CHICKEN]: 'Cooked Chicken',
    [BlockTypes.RAW_MUTTON]: 'Raw Mutton',
    [BlockTypes.COOKED_MUTTON]: 'Cooked Mutton',
    [BlockTypes.APPLE]: 'Apple',
    [BlockTypes.BREAD]: 'Bread',
    // New blocks
    [BlockTypes.WOOL]: 'Wool',
    [BlockTypes.BED]: 'Bed',
    [BlockTypes.CHEST]: 'Chest',
    [BlockTypes.SNOW]: 'Snow',
    [BlockTypes.ICE]: 'Ice',
    [BlockTypes.CACTUS]: 'Cactus',
    [BlockTypes.DEAD_BUSH]: 'Dead Bush',
    [BlockTypes.TALL_GRASS]: 'Tall Grass',
    [BlockTypes.FLOWER_RED]: 'Poppy',
    [BlockTypes.FLOWER_YELLOW]: 'Dandelion',
    [BlockTypes.MUSHROOM_RED]: 'Red Mushroom',
    [BlockTypes.MUSHROOM_BROWN]: 'Brown Mushroom',
    [BlockTypes.PUMPKIN]: 'Pumpkin',
    [BlockTypes.GRAVEL]: 'Gravel',
    [BlockTypes.CLAY]: 'Clay',
    [BlockTypes.SUGAR_CANE]: 'Sugar Cane',
    [BlockTypes.LEATHER]: 'Leather',
    [BlockTypes.FEATHER]: 'Feather',
    [BlockTypes.STRING]: 'String'
};

// What blocks drop when mined
export const BlockDrops = {
    [BlockTypes.GRASS]: BlockTypes.DIRT,
    [BlockTypes.STONE]: BlockTypes.COBBLESTONE,
    [BlockTypes.LEAVES]: BlockTypes.AIR,
    [BlockTypes.COAL_ORE]: BlockTypes.COAL,
    [BlockTypes.DIAMOND_ORE]: BlockTypes.DIAMOND
};

export function getBlockDrop(blockType) {
    if (BlockDrops[blockType] !== undefined) {
        return BlockDrops[blockType];
    }
    return blockType;
}

// Crafting recipes for 2x2 grid
export const CraftingRecipes = [
    {
        // Wood -> Planks (any position)
        name: 'Oak Planks',
        pattern: [[BlockTypes.WOOD]],
        result: { type: BlockTypes.PLANKS, count: 4 }
    },
    {
        // Planks -> Crafting Table
        name: 'Crafting Table',
        pattern: [
            [BlockTypes.PLANKS, BlockTypes.PLANKS],
            [BlockTypes.PLANKS, BlockTypes.PLANKS]
        ],
        result: { type: BlockTypes.CRAFTING_TABLE, count: 1 }
    },
    {
        // Cobblestone -> Stone (simplified smelting)
        name: 'Stone',
        pattern: [
            [BlockTypes.COBBLESTONE, BlockTypes.COBBLESTONE],
            [BlockTypes.COBBLESTONE, BlockTypes.COBBLESTONE]
        ],
        result: { type: BlockTypes.STONE, count: 4 }
    },
    {
        // Sand -> Glass (simplified smelting)
        name: 'Glass',
        pattern: [
            [BlockTypes.SAND, BlockTypes.SAND],
            [BlockTypes.SAND, BlockTypes.SAND]
        ],
        result: { type: BlockTypes.GLASS, count: 4 }
    },
    {
        // Brick blocks
        name: 'Bricks',
        pattern: [
            [BlockTypes.COBBLESTONE, BlockTypes.SAND],
            [BlockTypes.SAND, BlockTypes.COBBLESTONE]
        ],
        result: { type: BlockTypes.BRICK, count: 4 }
    },
    {
        // Dirt + Sand = Grass (for decoration)
        name: 'Grass Block',
        pattern: [
            [BlockTypes.DIRT, BlockTypes.LEAVES],
        ],
        result: { type: BlockTypes.GRASS, count: 1 }
    },
    {
        // Planks -> Sticks (horizontal to avoid conflict with sword)
        name: 'Sticks',
        pattern: [
            [BlockTypes.PLANKS, BlockTypes.PLANKS]
        ],
        result: { type: BlockTypes.STICK, count: 4 }
    },
    {
        // Coal + Stick = Torch (horizontal to avoid conflict)
        name: 'Torch',
        pattern: [
            [BlockTypes.COAL, BlockTypes.STICK]
        ],
        result: { type: BlockTypes.TORCH, count: 4 }
    },
    {
        // Iron ore smelting (simplified)
        name: 'Iron Ingot',
        pattern: [
            [BlockTypes.IRON_ORE, BlockTypes.COAL]
        ],
        result: { type: BlockTypes.IRON_INGOT, count: 1 }
    },
    {
        // Gold ore smelting (simplified)
        name: 'Gold Ingot',
        pattern: [
            [BlockTypes.GOLD_ORE, BlockTypes.COAL]
        ],
        result: { type: BlockTypes.GOLD_INGOT, count: 1 }
    },
    // Tools - Swords (2x2 simplified - 2 materials + stick)
    {
        name: 'Wooden Sword',
        pattern: [
            [BlockTypes.PLANKS, BlockTypes.PLANKS],
            [BlockTypes.STICK, BlockTypes.STICK]
        ],
        result: { type: BlockTypes.WOODEN_SWORD, count: 1 }
    },
    {
        name: 'Stone Sword',
        pattern: [
            [BlockTypes.COBBLESTONE, BlockTypes.COBBLESTONE],
            [BlockTypes.STICK, BlockTypes.STICK]
        ],
        result: { type: BlockTypes.STONE_SWORD, count: 1 }
    },
    {
        name: 'Iron Sword',
        pattern: [
            [BlockTypes.IRON_INGOT, BlockTypes.IRON_INGOT],
            [BlockTypes.STICK, BlockTypes.STICK]
        ],
        result: { type: BlockTypes.IRON_SWORD, count: 1 }
    },
    {
        name: 'Diamond Sword',
        pattern: [
            [BlockTypes.DIAMOND, BlockTypes.DIAMOND],
            [BlockTypes.STICK, BlockTypes.STICK]
        ],
        result: { type: BlockTypes.DIAMOND_SWORD, count: 1 }
    },
    // Pickaxes (3 materials on top, 1 stick below center)
    {
        name: 'Wooden Pickaxe',
        pattern: [
            [BlockTypes.PLANKS, BlockTypes.STICK],
            [BlockTypes.PLANKS, BlockTypes.PLANKS]
        ],
        result: { type: BlockTypes.WOODEN_PICKAXE, count: 1 }
    },
    {
        name: 'Stone Pickaxe',
        pattern: [
            [BlockTypes.COBBLESTONE, BlockTypes.STICK],
            [BlockTypes.COBBLESTONE, BlockTypes.COBBLESTONE]
        ],
        result: { type: BlockTypes.STONE_PICKAXE, count: 1 }
    },
    {
        name: 'Iron Pickaxe',
        pattern: [
            [BlockTypes.IRON_INGOT, BlockTypes.STICK],
            [BlockTypes.IRON_INGOT, BlockTypes.IRON_INGOT]
        ],
        result: { type: BlockTypes.IRON_PICKAXE, count: 1 }
    },
    {
        name: 'Diamond Pickaxe',
        pattern: [
            [BlockTypes.DIAMOND, BlockTypes.STICK],
            [BlockTypes.DIAMOND, BlockTypes.DIAMOND]
        ],
        result: { type: BlockTypes.DIAMOND_PICKAXE, count: 1 }
    },
    // Axes
    {
        name: 'Wooden Axe',
        pattern: [
            [BlockTypes.PLANKS, BlockTypes.PLANKS],
            [BlockTypes.PLANKS, BlockTypes.STICK]
        ],
        result: { type: BlockTypes.WOODEN_AXE, count: 1 }
    },
    {
        name: 'Stone Axe',
        pattern: [
            [BlockTypes.COBBLESTONE, BlockTypes.COBBLESTONE],
            [BlockTypes.COBBLESTONE, BlockTypes.STICK]
        ],
        result: { type: BlockTypes.STONE_AXE, count: 1 }
    },
    {
        name: 'Iron Axe',
        pattern: [
            [BlockTypes.IRON_INGOT, BlockTypes.IRON_INGOT],
            [BlockTypes.IRON_INGOT, BlockTypes.STICK]
        ],
        result: { type: BlockTypes.IRON_AXE, count: 1 }
    },
    {
        name: 'Diamond Axe',
        pattern: [
            [BlockTypes.DIAMOND, BlockTypes.DIAMOND],
            [BlockTypes.DIAMOND, BlockTypes.STICK]
        ],
        result: { type: BlockTypes.DIAMOND_AXE, count: 1 }
    },
    // Shovels (1 material + 1 stick vertical)
    {
        name: 'Wooden Shovel',
        pattern: [
            [BlockTypes.PLANKS],
            [BlockTypes.STICK]
        ],
        result: { type: BlockTypes.WOODEN_SHOVEL, count: 1 }
    },
    {
        name: 'Stone Shovel',
        pattern: [
            [BlockTypes.COBBLESTONE],
            [BlockTypes.STICK]
        ],
        result: { type: BlockTypes.STONE_SHOVEL, count: 1 }
    },
    {
        name: 'Iron Shovel',
        pattern: [
            [BlockTypes.IRON_INGOT],
            [BlockTypes.STICK]
        ],
        result: { type: BlockTypes.IRON_SHOVEL, count: 1 }
    },
    {
        name: 'Diamond Shovel',
        pattern: [
            [BlockTypes.DIAMOND],
            [BlockTypes.STICK]
        ],
        result: { type: BlockTypes.DIAMOND_SHOVEL, count: 1 }
    },
    // Bed (wool + planks)
    {
        name: 'Bed',
        pattern: [
            [BlockTypes.WOOL, BlockTypes.WOOL],
            [BlockTypes.PLANKS, BlockTypes.PLANKS]
        ],
        result: { type: BlockTypes.BED, count: 1 }
    },
    // Chest (planks + wood logs - different from crafting table)
    {
        name: 'Chest',
        pattern: [
            [BlockTypes.PLANKS, BlockTypes.WOOD],
            [BlockTypes.PLANKS, BlockTypes.WOOD]
        ],
        result: { type: BlockTypes.CHEST, count: 1 }
    },
    // Bread (simplified - wheat would be better but we don't have farming)
    {
        name: 'Bread',
        pattern: [
            [BlockTypes.TALL_GRASS, BlockTypes.TALL_GRASS]
        ],
        result: { type: BlockTypes.BREAD, count: 1 }
    },
    // Cooked food (simplified smelting with coal)
    {
        name: 'Cooked Porkchop',
        pattern: [
            [BlockTypes.RAW_PORK, BlockTypes.COAL]
        ],
        result: { type: BlockTypes.COOKED_PORK, count: 1 }
    },
    {
        name: 'Steak',
        pattern: [
            [BlockTypes.RAW_BEEF, BlockTypes.COAL]
        ],
        result: { type: BlockTypes.COOKED_BEEF, count: 1 }
    },
    {
        name: 'Cooked Chicken',
        pattern: [
            [BlockTypes.RAW_CHICKEN, BlockTypes.COAL]
        ],
        result: { type: BlockTypes.COOKED_CHICKEN, count: 1 }
    },
    {
        name: 'Cooked Mutton',
        pattern: [
            [BlockTypes.RAW_MUTTON, BlockTypes.COAL]
        ],
        result: { type: BlockTypes.COOKED_MUTTON, count: 1 }
    }
];
