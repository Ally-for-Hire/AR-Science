# AR-Science
This project is an AR tool that runs on the phone to help kids learn about and explore different kinds of cells and their parts. The tool should allow for a student to zoom in to different types of cells and their parts (e.g. mitochondria). The audience consists of upper elementary school and middle school aged students.

## Look and feel: the wireframe style

Everything we draw sits on **black** and is edged in one bright color (cyan `#40E6FF`), so it stands
out against any room.

- **3D models:** `components/ar-scenes/WireMaterials.ts`. The model is drawn as normal, plus two copies
  pushed slightly outward with the front faces hidden: a wide black halo and a thin cyan outline.
  Band widths are in meters (`HALO_WIDTH`, `LINE_WIDTH`) and stay the same at any zoom.
  Settings > **Wireframe look** turns it off.
- **Screens:** `components/ui/wire.ts` (colors, card and button styles) and `components/ui/WireButton.tsx`.
- **AR screen** (`app/ar.tsx`): hint card at the top ("Looking for a table or floor..." until a surface
  is found), the model name, and Swap / Reset / zoom - + at the bottom (design doc wireframe UC-02).

Check on a phone (not tested on a device yet): the outline needs Viro to apply override materials to
every mesh in a GLB. Viro's iOS code does this; on Android, if the model flickers or looks doubled,
turn off **Wireframe look** and tell the team.

Preview mockups of the look (drawn from the code's layout and sizes, not phone screenshots):
[overview](docs/previews/app-overview.png), [menu](docs/previews/app-0-menu.png),
[looking for a surface](docs/previews/app-1-looking.png), [model placed](docs/previews/app-2-dog-placed.png).
