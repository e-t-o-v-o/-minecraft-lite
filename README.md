# Minecraft Lite 🎮

A browser-based Minecraft clone built with Three.js. Features procedural world generation, crafting, combat, and survival mechanics.

![Minecraft Lite](https://img.shields.io/badge/Made%20with-Three.js-blue) ![License](https://img.shields.io/badge/License-MIT-green)

## 🎯 Features

### World
- **Infinite procedural world** with chunk-based generation
- **5 biomes**: Plains, Forest, Desert, Snow, Swamp
- **Day/night cycle** with dynamic lighting and clouds
- **Water bodies** with swimming physics
- **Caves and ore deposits**

### Gameplay
- **Block breaking & placing** with tool effectiveness
- **Crafting system** with 2x2 grid
- **Tool tiers**: Wood, Stone, Iron, Diamond
- **Combat**: Fight zombies at night
- **Animals**: Pigs, cows, sheep, chickens for food
- **Hunger system** with saturation
- **Drowning mechanic** when underwater

### Blocks & Items
- 68+ block and item types
- Ores: Coal, Iron, Gold, Diamond
- Building blocks: Wood, Stone, Brick, Glass
- Decorative: Flowers, Mushrooms, Pumpkins
- Food: Cooked meats, Bread, Apples

## 🎮 Controls

| Key | Action |
|-----|--------|
| **WASD** | Move |
| **Space** | Jump / Swim up |
| **Shift** | Sprint |
| **Left Click** | Mine / Attack |
| **Right Click** | Place / Eat / Use |
| **1-9** | Select hotbar slot |
| **E** | Open inventory |

## 🚀 Getting Started

### Play Online
Simply open `index.html` in a modern web browser, or host with any static file server.

### Local Development
```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/minecraft-lite.git
cd minecraft-lite

# Start a local server (Python)
python3 -m http.server 8080

# Or with Node.js
npx serve .

# Open in browser
open http://localhost:8080
```

## 📁 Project Structure

```
minecraft-lite/
├── index.html          # Main HTML file
├── styles.css          # UI styling
├── js/
│   ├── main.js         # Game initialization & loop
│   ├── world.js        # World generation & chunks
│   ├── player.js       # Player physics & controls
│   ├── inventory.js    # Inventory & crafting
│   ├── blocks.js       # Block types & recipes
│   ├── textures.js     # Procedural textures
│   ├── blockBreaking.js # Mining system
│   ├── droppedItem.js  # Item drops
│   ├── zombie.js       # Enemy AI
│   ├── animals.js      # Passive mobs
│   └── dayNight.js     # Time & lighting
└── README.md
```

## 🛠️ Technologies

- **Three.js** - 3D rendering
- **Vanilla JavaScript** - ES6 modules
- **HTML5 Canvas** - Procedural textures
- **CSS3** - UI styling

## 📋 Crafting Recipes

### Basic
| Recipe | Result |
|--------|--------|
| 🪵🪵 (2 Planks horizontal) | 4 Sticks |
| 🪵🪵🪵🪵 (4 Planks) | Crafting Table |
| ite🪵 (Coal + Stick) | 4 Torches |

### Tools
| Recipe | Result |
|--------|--------|
| 🧱🧱 / 🪵🪵 (Materials + Sticks) | Sword |
| 🧱🪵 / 🧱🧱 (L-shape) | Pickaxe |
| 🧱🧱 / 🧱🪵 (Square + Stick) | Axe |
| 🧱 / 🪵 (Vertical) | Shovel |

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📄 License

MIT License - feel free to use this project for learning or your own games!

## 🙏 Acknowledgments

- Inspired by Minecraft by Mojang
- Built with [Three.js](https://threejs.org/)
