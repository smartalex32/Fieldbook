export default {
  "gis-earth-models-datums-crs": {
    "H": "Orthometric height above the geoid, in metres.",
    "h": "Ellipsoidal height above the reference ellipsoid, in metres.",
    "N": "Geoid height above the reference ellipsoid, in metres."
  },
  "gis-vector-raster-topology": {
    "X": "East-west coordinate on the map, in the units of the map.",
    "Y": "North-south coordinate on the map, in the units of the map.",
    "GT_0": "Map X coordinate of the grid corner at column zero and row zero.",
    "GT_1": "Change in map X per column.",
    "GT_2": "Change in map X per row.",
    "GT_3": "Map Y coordinate of the grid corner at column zero and row zero.",
    "GT_4": "Change in map Y per column.",
    "GT_5": "Change in map Y per row.",
    "GT_i": "One of the six numbers, 0 to 5, that place the grid on the map.",
    "c": "Position across the grid, counted in cells from the left edge.",
    "r": "Position down the grid, counted in cells from the top edge."
  },
  "gis-dems-terrain-analysis": {
    "p": "Slope towards the east, the rise in height for each metre travelled east.",
    "q": "Slope towards the north, the rise in height for each metre travelled north.",
    "N": "Height of the cell to the north, in metres.",
    "E": "Height of the cell to the east, in metres.",
    "S": "Height of the cell to the south, in metres.",
    "W": "Height of the cell to the west, in metres.",
    "NE": "Height of the cell to the north-east, in metres.",
    "NW": "Height of the cell to the north-west, in metres.",
    "SE": "Height of the cell to the south-east, in metres.",
    "SW": "Height of the cell to the south-west, in metres.",
    "s": "Width of one grid cell on the ground, in metres.",
    "d": "Range from the point of tangency in the curvature approximation, in metres.",
    "R": "Effective Earth radius in the horizon correction, in metres."
  },
  "gis-los-viewshed-analysis": {
    "t": "Fraction of the distance from observer to target.",
    "z_o": "Height of the observer’s eye, in metres.",
    "z_t": "Height of the target, in metres, measured from the same zero as the observer.",
    "R": "Radius of the Earth, in metres.",
    "d": "Horizontal distance from the observer, in metres."
  },
  "gis-tiling-interpolation": {
    "\\hatz": "Estimated surface value at the requested location.",
    "i": "In a tile address, 0 or 1 to pick the left or right half. In the weighted average, the number of a nearby sample.",
    "w_i": "Weight of sample i, its say in the average.",
    "z_i": "Measured value at sample i.",
    "d_i": "Distance from the wanted place to sample i.",
    "p": "Power that sets how quickly the weight of a sample falls with distance.",
    "z": "Zoom level, counted from 0 for the whole world.",
    "x": "Column of the tile at this zoom level, counted from the west.",
    "y": "Row of the tile at this zoom level, counted from the north.",
    "j": "In a tile address, 0 or 1 to pick the upper or lower half."
  },
  "gis-correction-environmental-indices": {
    "dNBR": "Fall in the burn ratio, its value before the fire minus its value after.",
    "NBR_pre": "Normalised burn ratio before the fire.",
    "NBR_post": "Normalised burn ratio after the fire.",
    "a": "Reflectance in the first of the two bands.",
    "b": "Reflectance in the second of the two bands.",
    "Red": "Red-band reflectance.",
    "Green": "Green-band reflectance.",
    "NIR": "Near-infrared reflectance.",
    "R": "Share of the sunlight that the ground reflects, with the effect of the air removed.",
    "D": "Whole number stored for the pixel.",
    "o": "Offset to add, stored with the Sentinel-2 image as BOA_ADD_OFFSET.",
    "s": "Scale to divide by, stored with the Sentinel-2 image as QUANTIFICATION_VALUE."
  },
  "gis-lidar-point-clouds": {
    "R": "Range from the lidar instrument to the reflecting surface, in metres.",
    "c": "Speed of light, in metres per second.",
    "Δt": "Round-trip echo delay, in seconds.",
    "CHM": "Canopy height model, the height of plants above the ground.",
    "DSM": "Digital surface model, representing the height of the top surface.",
    "DTM": "Digital terrain model, representing the bare ground elevation."
  },
  "gis-photogrammetry-3d": {
    "Z": "Distance from the cameras to the point, in metres.",
    "f": "Camera focal length expressed in pixels.",
    "B": "Separation between the two camera centres, in metres.",
    "d": "Disparity, the sideways shift of the point between the two pictures, in pixels.",
    "px": "Pixels, the image coordinate unit."
  },
  "gis-uncertainty-data-quality": {
    "RMSE": "Root mean squared horizontal position error, in metres when differences use metres.",
    "i": "Number of one checkpoint.",
    "Δx_i": "East-west error at checkpoint i, in metres.",
    "Δy_i": "North-south error at checkpoint i, in metres.",
    "n": "Number of checkpoints.",
    "A": "First measured quantity.",
    "B": "Second measured quantity.",
    "Δ": "Difference between a mapped coordinate and the independent reference.",
    "x_i": "East-west coordinate of checkpoint i.",
    "y_i": "North-south coordinate of checkpoint i.",
    "Var": "Variance, the expected squared deviation from the mean.",
    "Cov": "Covariance, the joint variation of two quantities around their means."
  },
  "gis-web-3d-architecture": {
    "h": "Ellipsoidal height, in metres.",
    "H": "Orthometric height referenced to the geoid, in metres.",
    "N": "Geoid undulation, geoid height above the ellipsoid, in metres."
  },
  "gis-map-projections-geodesics": {
    "J": "Jacobian matrix, the small table that says how a step on the ground becomes a step on the map.",
    "φ": "Latitude.",
    "sec": "Secant of the latitude, equal to the reciprocal of its cosine."
  }
};
