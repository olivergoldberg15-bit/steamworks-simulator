# Steamworks

[Play on GitHub Pages](https://olivergoldberg15-bit.github.io/steamworks-simulator/) or download index.html and open it locally in a WebGL 2 browser.

Build steam vehicles from an empty shed. No accounts, network calls or build tools are required to play. Designs are stored in the current browser.

## First run

1. Choose Rail train and install a frame. Press B to browse parts. Prioritize speed, pull or range to reorder suggestions. Select one to three rail bases. Extra engines duplicate the lead build.
2. Press T and choose each missing part. Use a coal grate and coal bunker for manual firing. Add an enclosed cab from Body. L opens the wagon yard.
3. Press T to choose a route. In view 5 drag or scroll the throttle, brake, draft and cutoff labels. Click the fire door and shovel coal. Close the door to reduce heat loss. Use Road / firebox to change your sight line.
4. W and S override the regulator. Space brakes. J adds coal. Stop at each scheduled platform and use F to depart. M services a stopped engine.
5. Use 8 for an orbiting drone, 9 for the 3D section and E for cycle diagrams. Drag to orbit and scroll to zoom. Escape returns to the shed.

## Build

Run `npm ci` then `bun build.mjs`. Commit the resulting index.html with source edits. GitHub Pages serves the main branch root.

Blender generated the shovel mesh. Rebuild with `blender -b --factory-startup -P shovel.py`. Run `uv run --with iapws==1.5.5 steam.py` to regenerate the steam table. Its columns are saturation temperature, vapor enthalpy, liquid enthalpy and specific volume in SI-derived units (°C, kJ/kg, kJ/kg, m³/kg). Pressure spans 0.101325 to 1.261325 MPa absolute. The game interpolates temperature and vapor enthalpy.

The steam cycle, wear, traction and braking are approximate. The simulation uses one representative plant for synchronized engines with per-engine supplies. Section geometry illustrates operation and is not a fabrication drawing.

## Credits

Original game code and models are MIT licensed. Three.js and cannon-es use MIT licenses. The built file includes their notices. Noto Sans is distributed under the Open Font License in FONT-LICENSE. The whistle is [Parovoz sound by Alex Alex Lep](https://commons.wikimedia.org/wiki/File:Parovoz_sound.ogg), public domain, converted and normalized.
