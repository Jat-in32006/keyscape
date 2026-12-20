# Asset manifest

All downloaded textures and HDRIs are CC0 1.0 Universal (Public Domain) from Poly Haven. Normal maps use the OpenGL (+Y) convention, which matches Three.js.

## PBR texture sets (1K JPG: diffuse, normal, roughness, AO)

| Asset | Source | Real size | Used in | Maps |
| --- | --- | --- | --- | --- |
| Wood Floor (`wood_floor`) | [source](https://polyhaven.com/a/wood_floor) | 1700000 mm | bedroom, cafe, library, cabin | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Old Wood Floor (`old_wood_floor`) | [source](https://polyhaven.com/a/old_wood_floor) | 3000000 mm | lakeside, garden, beach, cabin | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Wood Table 001 (`wood_table_001`) | [source](https://polyhaven.com/a/wood_table_001) | 1500000 mm | bedroom, cafe, library, cyberpunk, office, cabin | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Dark Wooden Planks (`dark_wooden_planks`) | [source](https://polyhaven.com/a/dark_wooden_planks) | 2000000 mm | cabin, library, cyberpunk | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Painted Plaster Wall (`painted_plaster_wall`) | [source](https://polyhaven.com/a/painted_plaster_wall) | 2000000 mm | bedroom, cafe, office | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Rough Linen (`rough_linen`) | [source](https://polyhaven.com/a/rough_linen) | 270708 mm | bedroom, cabin, office | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Brown Leather (`brown_leather`) | [source](https://polyhaven.com/a/brown_leather) | 400000 mm | cafe, library, cabin | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Marble 01 (`marble_01`) | [source](https://polyhaven.com/a/marble_01) | 1500000 mm | cafe, office, library | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Leafy Grass (`leafy_grass`) | [source](https://polyhaven.com/a/leafy_grass) | 2000000 mm | lakeside, garden, mountain, cabin | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Dark Rock (`dark_rock`) | [source](https://polyhaven.com/a/dark_rock) | 2421198 mm | lakeside, mountain, garden, beach | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Snow 02 (`snow_02`) | [source](https://polyhaven.com/a/snow_02) | 2000000 mm | mountain, cabin, bedroom, office, library | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Coast Sand 01 (`coast_sand_01`) | [source](https://polyhaven.com/a/coast_sand_01) | 15000000 mm | beach, garden | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Bark Brown 02 (`bark_brown_02`) | [source](https://polyhaven.com/a/bark_brown_02) | 999999 mm | lakeside, cabin, mountain, beach, garden | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Clay Roof Tiles (`clay_roof_tiles`) | [source](https://polyhaven.com/a/clay_roof_tiles) | 4000000 mm | cabin, cafe | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Brick Wall 001 (`brick_wall_001`) | [source](https://polyhaven.com/a/brick_wall_001) | 3000000 mm | cafe, bedroom, cyberpunk | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |
| Concrete Floor Worn 001 (`concrete_floor_worn_001`) | [source](https://polyhaven.com/a/concrete_floor_worn_001) | 3000000 mm | office, cyberpunk | `diffuse.jpg`, `normal.jpg`, `roughness.jpg`, `ao.jpg` |

## HDRI lighting (1K Radiance HDR)

| Asset | Source | Used in | Purpose |
| --- | --- | --- | --- |
| Studio Small 09 (`studio_small_09`) | [source](https://polyhaven.com/a/studio_small_09) | bedroom, cafe, library, cabin, office, cyberpunk | Interior reflections |
| Kloppenheim 06 (`kloppenheim_06`) | [source](https://polyhaven.com/a/kloppenheim_06) | lakeside, mountain, beach, garden | Daylight outdoor reflections |
| Rogland Moonlit Night (`rogland_moonlit_night`) | [source](https://polyhaven.com/a/rogland_moonlit_night) | lakeside, mountain, beach, garden | Moonlit outdoor reflections |

## Procedural assets

- Water surface normal map: deterministic Gerstner-style wave sum generated in `src/three/water.js`. No external texture is used.
- Keyboard legends, posters, screens, chalkboards and menu art: local canvas painting.
- Hand models: existing WebXR generic-hand GLB files in `public/models/`.
