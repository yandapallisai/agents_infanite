# AgentsInfinite: The Infinite Spark

A 3D scroll story built with React, Three.js and Vite.

- `npm install`, then `npm run dev` to work on it, `npm run build` to create the `dist` folder for hosting.
- `src/data/story.js`: all story text and when each caption appears.
- `src/components/`: the React components. `Scene.jsx` mounts the 3D world.
- `src/hooks/useStory.js`: smooth scrolling and the one animation loop.
- `src/three/`: the Three.js code. `world.js` holds the scene timelines, `tv.js` the hero robot and the workshop on its screen, `robots.js` the two robot designs, `bots.js` the paper helpers, `road.js` the infinity road, `person.js` the people.
- `src/lib/palette.js`: the Fibonacci colour theme. Change `SEED` here and `--h0` in `src/style.css` to shift every colour at once.
