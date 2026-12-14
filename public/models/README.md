# Real-world city model

The live viewer loads one textured GLB model from:

`public/models/real-city.glb`

## Create the model (no API key)

1. Open https://urbangeoanalytics.com/opengeoworld/
2. Choose a location. For this HAY prototype, use The Iconic Tower, New Administrative Capital, Egypt (30.01271, 31.69385). Search for `The Iconic Tower, Al Sheikh Mohamed Ibn Zaid Northern Axis` or select the map result at those coordinates. Egypt uses OpenStreetMap building footprints and available Esri aerial imagery; building heights and facade details may be incomplete or estimated.
3. Choose a radius (start with 300 m) and build the 3D map.
4. In the final Fly / Walk step, use **Download → GLB**.
5. In this repository, create `public/models/` if it does not exist.
6. Upload the downloaded file there and name it exactly `real-city.glb`.
7. Refresh the Vite preview.

The viewer frames the imported model automatically. Drag to orbit, scroll to zoom, and right-drag to pan.

## Important data note

OpenGeoWorld labels measured, mapped, estimated and generated layers. Its facade textures are generic generated photo tiles, not photographs of the actual building facades. For this Egypt scene, the source reported 37 OSM building footprints, 15 generated building meshes and 145 road segments. This is useful real-world context, but it is not a survey-grade or photogrammetric reconstruction of every facade.

The HAY branding is a presentation layer; the imported GLB remains the real-world reference scene. Keep the source attribution included in the exported model.
