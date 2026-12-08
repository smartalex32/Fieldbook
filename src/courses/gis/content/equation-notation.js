export default {
  "gis-earth-models-datums-crs": {
    "H": "Orthometric height above the geoid, in metres.",
    "h": "Ellipsoidal height above the reference ellipsoid, in metres.",
    "N": "Geoid height above the reference ellipsoid, in metres."
  },
  "gis-vector-raster-topology": {
    "X": "Map coordinate along the indicated axis in the raster coordinate reference system.",
    "Y": "Map coordinate along the indicated axis in the raster coordinate reference system.",
    "GT_0": "Map X coordinate of the grid corner at column zero and row zero.",
    "GT_1": "Change in map X per column.",
    "GT_2": "Change in map X per row.",
    "GT_3": "Map Y coordinate of the grid corner at column zero and row zero.",
    "GT_4": "Change in map Y per column.",
    "GT_5": "Change in map Y per row.",
    "GT_i": "Coefficient i in the raster affine geotransform.",
    "c": "Column coordinate in grid cells.",
    "r": "Row coordinate in grid cells."
  },
  "gis-dems-terrain-analysis": {
    "p": "Estimated slope along the east axis, elevation rise per horizontal distance.",
    "q": "Estimated slope along the north axis, elevation rise per horizontal distance.",
    "N": "Elevation of the neighboring grid cell in the compass direction indicated.",
    "E": "Elevation of the neighboring grid cell in the compass direction indicated.",
    "S": "Elevation of the neighboring grid cell in the compass direction indicated.",
    "W": "Elevation of the neighboring grid cell in the compass direction indicated.",
    "NE": "Elevation of the neighboring grid cell in the compass direction indicated.",
    "NW": "Elevation of the neighboring grid cell in the compass direction indicated.",
    "SE": "Elevation of the neighboring grid cell in the compass direction indicated.",
    "SW": "Elevation of the neighboring grid cell in the compass direction indicated.",
    "s": "Cell spacing in the horizontal plane, in metres in the example.",
    "d": "Range from the point of tangency in the curvature approximation, in metres.",
    "R": "Effective Earth radius in the horizon correction, in metres."
  },
  "gis-los-viewshed-analysis": {
    "t": "Fraction of the distance from observer to target.",
    "z_o": "Observer or target elevation on the same vertical datum.",
    "z_t": "Observer or target elevation on the same vertical datum.",
    "R": "Effective Earth radius in the curvature approximation, in metres.",
    "d": "Horizontal distance used in the curvature correction, in metres."
  },
  "gis-tiling-interpolation": {
    "\\hatz": "Estimated surface value at the requested location.",
    "i": "Index identifying a nearby sample in the interpolation sum.",
    "w_i": "Interpolation weight for sample i.",
    "z_i": "Measured value at sample i.",
    "d_i": "Distance between the target and sample i.",
    "p": "Positive distance weighting exponent controlling how rapidly sample influence falls off.",
    "z": "Tile zoom level in tile indexing.",
    "x": "Tile column or row at the stated zoom level.",
    "y": "Tile column or row at the stated zoom level.",
    "j": "Row offset selecting which child tile is considered."
  },
  "gis-correction-environmental-indices": {
    "dNBR": "Differenced normalized burn ratio, before-fire NBR minus after-fire NBR.",
    "NBR_pre": "Normalized burn ratio before the fire.",
    "NBR_post": "Normalized burn ratio after the fire.",
    "a": "The two input band reflectances in the normalized difference.",
    "b": "The two input band reflectances in the normalized difference.",
    "Red": "Red-band reflectance.",
    "Green": "Green-band reflectance.",
    "NIR": "Near-infrared reflectance.",
    "R": "Decoded bottom-of-atmosphere reflectance.",
    "D": "Encoded digital number for a pixel.",
    "o": "Band-specific BOA_ADD_OFFSET stored with the Sentinel-2 Level-2A product.",
    "s": "QUANTIFICATION_VALUE converting the offset-adjusted digital number to reflectance."
  },
  "gis-lidar-point-clouds": {
    "R": "Range from the lidar instrument to the reflecting surface, in metres.",
    "c": "Speed of light in the propagation medium, in m/s.",
    "Δt": "Round-trip echo delay, in seconds.",
    "CHM": "Canopy height model.",
    "DSM": "Digital surface model, representing the height of the top surface.",
    "DTM": "Digital terrain model, representing the bare ground elevation."
  },
  "gis-photogrammetry-3d": {
    "Z": "Camera-frame depth from a rectified stereo pair, in metres.",
    "f": "Camera focal length expressed in pixels.",
    "B": "Separation between the two camera centres, in metres.",
    "d": "Horizontal disparity between matching rectified image coordinates, in pixels.",
    "px": "Pixels, the image coordinate unit."
  },
  "gis-uncertainty-data-quality": {
    "RMSE": "Root mean squared horizontal position error, in metres when differences use metres.",
    "i": "Checkpoint index.",
    "Δx_i": "Signed map-coordinate error at checkpoint i in the indicated axis.",
    "Δy_i": "Signed map-coordinate error at checkpoint i in the indicated axis.",
    "n": "Number of independent check measurements included in the comparison.",
    "A": "Measured quantities whose difference has uncertainty.",
    "B": "Measured quantities whose difference has uncertainty.",
    "Δ": "Difference between a mapped coordinate and the independent reference.",
    "x_i": "Coordinate of checkpoint i along the indicated map axis.",
    "y_i": "Coordinate of checkpoint i along the indicated map axis.",
    "Var": "Variance, the expected squared deviation from the mean.",
    "Cov": "Covariance, the joint variation of two quantities around their means."
  },
  "gis-web-3d-architecture": {
    "h": "Ellipsoidal height, in metres.",
    "H": "Orthometric height referenced to the geoid, in metres.",
    "N": "Geoid undulation, geoid height above the ellipsoid, in metres."
  },
  "gis-map-projections-geodesics": {
    "J": "Local Jacobian of the map projection.",
    "φ": "Latitude used in the projection scale example.",
    "sec": "Secant of the latitude, equal to the reciprocal of its cosine."
  }
};
