# Rocket Rush - Space Flappy

A space-themed endless runner game inspired by Flappy Bird. Navigate your rocket through an asteroid field, collect power-ups, and survive as long as possible!

## About

Rocket Rush is a browser-based arcade game where players pilot a rocket ship through space, avoiding rotating asteroids while collecting various power-ups. The game features smooth animations, particle effects, and progressively increasing difficulty.

## Features

- **Smooth Gameplay**: Responsive controls with realistic physics
- **Dynamic Obstacles**: Rotating asteroids with procedurally generated gaps
- **Power-Up System**: Three types of power-ups to help you survive
  - Shield: Temporary protection from asteroid collisions
  - Score Boost: Instant +5 points
  - Slow Motion: Temporarily reduces game speed
- **Visual Effects**:
  - Animated star field background
  - Particle effects for thrust and collisions
  - Dynamic rocket rotation based on velocity
  - Pulsing power-up animations
- **Progressive Difficulty**: Game speed increases every 10 points
- **High Score Tracking**: Automatically saves your best score locally
- **Responsive Design**: Centered game canvas with gradient space background

## How to Play

### Installation

1. Clone or download this repository
2. Open `index.html` in any modern web browser
3. No build process or dependencies required!

### Controls

- **SPACE** or **CLICK**: Boost the rocket upward
- The rocket constantly falls due to gravity
- Tap repeatedly to maintain altitude
- Navigate through gaps in asteroid fields

### Objective

- Avoid collision with asteroids and screen boundaries
- Each asteroid you pass earns 1 point
- Collect power-ups for advantages
- Beat your high score!

## Power-Ups

| Power-Up | Color | Effect |
|----------|-------|--------|
| Shield | Cyan | Grants temporary invincibility (5 seconds) |
| Score Boost | Yellow/Gold | Instantly adds 5 points to your score |
| Slow Motion | Purple | Reduces game speed for 3 seconds |

## Technical Details

### Technologies Used

- **HTML5 Canvas**: For rendering graphics
- **Vanilla JavaScript**: Game logic and physics
- **CSS3**: Styling and layout with gradients and animations
- **LocalStorage API**: High score persistence

### Game Mechanics

- **Gravity**: 0.15 units per frame
- **Jump Power**: -6 units (upward)
- **Initial Speed**: 3 pixels per frame
- **Speed Increase**: +0.1 every 10 points
- **Asteroid Gap**: 280 pixels
- **Power-Up Spawn Rate**: ~90% chance every 200 frames

### Browser Compatibility

Works on all modern browsers that support HTML5 Canvas:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Game Structure

```
flappy-rocket/
├── index.html      # Main HTML file with game UI and styling
├── game.js         # Game logic, physics, and rendering
└── README.md       # This file
```

## Development

The game uses a simple architecture:

- **Game Loop**: Runs at 60 FPS using `requestAnimationFrame`
- **Object-Oriented Design**: Asteroid and PowerUp classes
- **Collision Detection**: Bounding box collision system
- **State Management**: Simple boolean flags for game states

### Key Classes and Functions

- `Asteroid`: Handles asteroid generation, movement, and collision
- `PowerUp`: Manages power-up behavior and collection
- `gameLoop()`: Main game loop for updates and rendering
- `drawRocket()`: Renders the rocket with rotation and effects
- `createParticles()`: Generates particle effects

## Credits

Created as a browser-based arcade game. Inspired by the classic Flappy Bird gameplay.

## License

Free to use and modify for personal and educational purposes.

---

Enjoy your space adventure and good luck beating your high score!
