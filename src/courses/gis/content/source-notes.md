## Acquisition and examples

Cascade Basin, its sensor coordinates, the remote-sensing scenes and the LiDAR returns are synthetic. The continental silhouettes in the projection lab are schematic. Lab data and expected outputs are reproducible without external datasets, accounts or services.

## Four models

- **Projections.** Equirectangular and Web Mercator use the WGS84 semi-major axis as their spherical radius. Web Mercator is clipped to the square XYZ latitude limits. Albers uses the WGS84 ellipsoid with 29.5° and 45.5° standard parallels and −96° central meridian for demonstration. Its course map extends beyond the design region to show distortion. Robinson uses linear interpolation of published 5° table samples. Tissot indicatrices come from local finite differences, normalised by ellipsoidal east and north ground metres. The plotted paths are spherical. The distance readout uses WGS84 Vincenty inverse and reports a failure to converge, if encountered, rather than changing the distance model.
- **Terrain.** A 128 × 128 north-up grid samples synthetic terrain every 30 m. Derivative products use a full Horn neighbourhood. Each geometric sightline is sampled along a Bresenham grid path. The model subtracts Earth curvature relative to the observer tangent and assumes ground-level targets, a constant Earth radius, no refraction and no additional clutter.
- **Spectral indices.** Each of six bands is a surface reflectance in the synthetic scene. Correlated brightness variation across bands demonstrates why common multiplicative scale cancels in normalised differences. The model masks a near-zero denominator. Raw product decoding, native band footprints, quality masking and atmospheric effects are taught separately.
- **LiDAR.** The scene has 1,250 synthetic two-return pulses and 2,500 points. Each transect has regular bins with preclassified ground support. Display filters do not change the full-point DTM or DSM bin estimates. The built patch supplies an idealised ground sample in its bins. Its heights represent structures when compared with the DTM. A canopy release would mask that patch.

## Documentation baselines

Examples use documented interfaces for GDAL 3.13, PROJ 9.8, QGIS 3.44 LTR, PostGIS 3.7 and CesiumJS 1.148.1. The reference links describe the intended tool functions. Record the exact runtime release, grids and dataset version for executable handoffs. The QGIS project records 4.4.0 as an LTR candidate and 3.44.16 as the long-term release at the 3 December 2026 course verification date. Tool snippets assume inputs and services described in the lessons. They run outside Fieldbook.

## Coverage map

| Study area | Published sequence |
| --- | --- |
| Geographic representation and georeferencing | Spatial thinking and Earth reference, spatial representations and queries |
| Sampled surfaces and line-of-sight | Terrain and sampled surfaces |
| Sensing physics, data products and band math | Remote sensing and spectral products |
| Change, point clouds and geometry recovery | Classification and reconstruction |
| Accuracy, interoperability and scientific applications | Quality, systems and applications |
