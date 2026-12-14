# Real-world city model

The live viewer loads one textured GLB model from:

`public/models/real-city.glb`

## Create the model (no API key)

1. Open https://urbangeoanalytics.com/opengeoworld/
2. Choose a location. For the sharpest open aerial imagery and measured building data, start with central Paris, France (the project uses IGN aerial photos and measured building data there).
3. Choose a radius (start with 300 m) and build the 3D map.
4. In the final Fly / Walk step, use **Download → GLB**.
5. In this repository, create `public/models/` if it does not exist.
6. Upload the downloaded file there and name it exactly `real-city.glb`.
7. Refresh the Vite preview.

The viewer frames the imported model automatically. Drag to orbit, scroll to zoom, and right-drag to pan.

## Important data note

OpenGeoWorld labels measured, mapped, estimated and generated layers. Its facade textures are generic generated photo tiles, not photographs of the actual building facades. In France it has the strongest open-data coverage (IGN measured buildings, 1 m terrain and 20 cm aerial imagery). Elsewhere the building geometry is mainly OpenStreetMap and aerial imagery availability varies by country.

The HAY branding is a presentation layer; the imported GLB remains the real-world reference scene. Keep the source attribution included in the exported model.
