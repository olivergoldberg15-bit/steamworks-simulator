# Steamworks

[Play on GitHub Pages](https://olivergoldberg15-bit.github.io/steamworks-simulator/) or download index.html and open it locally in a WebGL 2 browser.

Build steam vehicles from an empty shed. No accounts, network calls or build tools are required to play. Designs are stored in the current browser.

## First run

1. Choose Rail train and install a frame. Press B to browse parts. Prioritize speed, pull or range to reorder suggestions. Use + Frame to add a bare chassis or + Copy to make an independent copy. Switch between the lead and up to two helpers using the engine buttons. The selected engine moves to the front service bay. Test drives restore the lead to the front. Each engine keeps its own parts, paint and tuning.
2. Press T and choose each missing part. Use a coal grate and coal bunker for manual firing. Add an enclosed cab from Body. L opens the wagon yard.
3. Press T to choose a route. In view 5 drag or scroll the throttle, brake, draft and cutoff labels. Click the fire door and shovel coal. Close the door to reduce heat loss. Use Road / firebox to change your sight line.
4. W and S override the regulator. Space brakes. J adds coal. Stop at each scheduled platform and use F to depart. M services a stopped engine.
5. Use 8 for an orbiting drone, 9 for the 3D section and E for cycle diagrams. Drag to orbit and scroll to zoom. Escape returns to the shed.

## Workshop and incline testing

Enable Manual assembly before fitting a piston engine or boiler. Choose each of three subassemblies and press Mount assembly. To revise a fitted part, click it in the shed and choose Rebuild. Use T to find unfinished locomotives. The whole train is saved in one blueprint. Older multiple-engine blueprints start with matching engines that can now be edited separately.

Summit incline has a level approach followed by a 1,410 m rail climb to a 24% grade or a 290 m road climb to 42%. The display tracks current and peak grade, and rail tractive force in kN. The first station is beyond the rising grade. These are extreme sandbox test conditions.

## Build

Run `npm ci` then `bun build.mjs`. Commit the resulting index.html with source edits. GitHub Pages serves the main branch root.

Blender generated the shovel mesh. Rebuild with `blender -b --factory-startup -P shovel.py`. Run `uv run --with iapws==1.5.5 steam.py` to regenerate the steam table. Its columns are saturation temperature, vapor enthalpy, liquid enthalpy and specific volume in SI-derived units (°C, kJ/kg, kJ/kg, m³/kg). Pressure spans 0.101325 to 1.261325 MPa absolute. The game interpolates temperature and vapor enthalpy.

The steam cycle, wear, traction and braking are approximate. Each locomotive has its own simplified plant, fuel, water, pressure, traction and braking. Helpers are automatically stoked and share the lead regulator and cutoff command. The player operates the lead cab and firebox. Wear and breakdowns are modeled on the lead engine. The train uses a shared longitudinal speed without coupler slack. Section geometry illustrates operation and is not a fabrication drawing.

## Credits

Original game code and models are MIT licensed. Three.js and cannon-es use MIT licenses. The built file includes their notices. Noto Sans is distributed under the Open Font License in FONT-LICENSE. The whistle is [Parovoz sound by Alex Alex Lep](https://commons.wikimedia.org/wiki/File:Parovoz_sound.ogg), public domain, converted and normalized.
