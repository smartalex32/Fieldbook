const gis = {
  label: 'USGS, Geographic Information Systems Educational Resources',
  url: 'https://www.usgs.gov/centers/wetland-and-aquatic-research-center/science/usgs-geographic-information-systems-gis',
};
const elevation = {
  label: 'USGS, Coordinate systems, datums and resolution of digital elevation models',
  url: 'https://www.usgs.gov/faqs/what-projection-horizontal-datum-vertical-datum-and-resolution-a-usgs-digital-elevation-model',
};
const sensing = {
  label: 'NASA Earth Observatory, Remote Sensing',
  url: 'https://science.nasa.gov/earth/earth-observatory/remote-sensing/',
};
const surface = {
  label: 'USGS, Landsat Collection 2 Surface Reflectance',
  url: 'https://www.usgs.gov/landsat-missions/landsat-collection-2-surface-reflectance',
};
const lidar = {
  label: 'USGS, 3D Elevation Program Standards and Specifications',
  url: 'https://www.usgs.gov/ngp-standards-and-specifications/3d-elevation-program-standards-and-specifications',
};
const tiles = {
  label: 'Open Geospatial Consortium, OGC API – Tiles',
  url: 'https://ogcapi.ogc.org/tiles/',
};
const metadata = {
  label: 'USGS, 3DEP Spatial Metadata',
  url: 'https://www.usgs.gov/3d-elevation-program/3dep-spatial-metadata',
};

export const mapsAndLayers = {
  id: 'gis-what-a-geographic-information-system-does',
  title: 'What a geographic information system does',
  summary: 'Distinguish a place, a geographic record and the map that displays it.',
  markdown: true,
  intuition: 'Picture a drawer of clear plastic sheets, all cut to the same map. One has the roads, one has the rivers and one has the schools. Lay two on top of each other and you can see which school is near a river. A geographic information system does this with data.',
  figureAfter: 'A map combines layers',
  conceptFigures: {
    'A record can carry a location': 'record-with-place',
    'A location needs shared meaning': 'same-place-or-shifted',
  },
  intro: true,
  minutes: 7,
  concepts: [
    { title: 'A record can carry a location', text: 'A rain gauge has a location, and its readings have values and times. A geographic record connects information to a point, a line, an area or another spatial representation. A digital map can draw the record as a symbol while keeping the details available as data.' },
    { title: 'A map combines layers', text: 'A geographic information system, or GIS, stores and relates information about places. A layer groups data of a particular kind. One layer can hold gauge locations, a second the boundary of a drainage basin, and a third heights across the hills. The layers describe the same region in different ways.' },
    { title: 'A location needs shared meaning', text: 'Layers only line up correctly when their locations refer to the same places. The numbers on a layer need a rule for finding those places on Earth. This course starts with location and representation, then follows the layers through analysis, a quality check and publication.' },
  ],
  questions: [],
  sources: [gis],
};

export const earthToMap = {
  id: 'gis-from-globe-to-coordinate-grid',
  title: 'From the globe to a coordinate grid',
  summary: 'Understand angles, reference surfaces and the trade-offs involved in flattening Earth.',
  markdown: true,
  intuition: 'Peel an orange and press the peel flat on a table. It tears, or you have to stretch it. Every flat map of the round Earth has the same problem, and every map maker has to choose where the stretch goes.',
  conceptFigures: {
    'Two angles describe a location': 'two-angles',
    'A model gives the angles meaning': 'smooth-earth-model',
    'A projection lays positions on a plane': 'orange-peel',
  },
  intro: true,
  minutes: 8,
  prerequisites: ['gis-what-a-geographic-information-system-does'],
  concepts: [
    { title: 'Two angles describe a location', text: 'Latitude describes how far north or south a place is in angular terms. Longitude describes its angle east or west of a chosen starting meridian. A degree is a fraction of a full turn. One degree of longitude spans a smaller ground distance near a pole than near the equator.' },
    { title: 'A model gives the angles meaning', text: 'Earth has mountains, valleys and an irregular shape. A smooth, slightly flattened model called an ellipsoid helps describe positions. A datum ties a coordinate system to Earth so people using that system agree where its measurements start and how they line up. Height also needs a reference. A height above a smooth ellipsoid can differ from a height measured against a level surface tied to gravity.' },
    { title: 'A projection lays positions on a plane', text: 'A map projection uses a mathematical rule to turn globe coordinates into positions on a flat grid. Like flattening an orange peel, flattening Earth changes some relationships. A map may preserve local angles or preserve areas, with trade-offs elsewhere. This is why the coordinate reference, units and projection belong with the data.' },
  ],
  questions: [],
  sources: [gis, elevation],
};

export const shapesAndGrids = {
  id: 'gis-shapes-grids-and-spatial-questions',
  title: 'Shapes, grids and questions about place',
  summary: 'See why stored shapes and cell grids support different kinds of spatial questions.',
  markdown: true,
  intuition: 'You can describe a garden in two ways. Draw its fence as an outline, or lay a net over it and note what grows in each square. The outline is good for asking who owns the garden. The net is good for asking how much of it is grass.',
  conceptFigures: {
    'Shapes represent separate objects': 'point-line-area',
    'A grid represents values across an area': 'grid-of-heights',
    'Location gives a database another way to match': 'on-the-boundary',
  },
  intro: true,
  minutes: 7,
  prerequisites: ['gis-earth-models-datums-crs'],
  concepts: [
    { title: 'Shapes represent separate objects', text: 'Vector data uses coordinates to store shapes. A point can represent a gauge, a line can trace a stream, and a polygon can enclose a basin. The data may include a table of attributes, such as station names or the date when a boundary was surveyed.' },
    { title: 'A grid represents values across an area', text: 'A raster is a grid of cells. In an elevation raster a cell stores a height associated with its portion of the grid. Cell size and the placement of the grid affect what detail it can represent. A cell can also carry a flag for missing information rather than a valid measured value.' },
    { title: 'Location gives a database another way to match', text: 'Two records can be related because their names match. Spatial data can also match them by location, such as a gauge within a boundary. A gauge exactly on a boundary shows why the rule matters. Depending on the query, the gauge might count in both basins, in one basin or in neither. A spatial index is a lookup structure that identifies nearby candidates so the system can do the more exact geometry check on fewer records.' },
  ],
  questions: [],
  sources: [gis],
};

export const terrainGrids = {
  id: 'gis-what-an-elevation-grid-represents',
  title: 'What an elevation grid represents',
  summary: 'Read heights as a sampled surface and connect cell spacing to slope and visibility.',
  markdown: true,
  intuition: 'Walk over a hill in the dark and touch the ground with a stick every thirty steps. You learn a list of heights and nothing about what lies between them. A height grid is that list, made for a whole landscape.',
  conceptFigures: {
    'A grid is a sampled surface': 'sampled-hill',
    'A height difference has a horizontal distance': 'rise-over-run',
    'The grid omits some detail': 'ridge-between-cells',
  },
  intro: true,
  minutes: 7,
  prerequisites: ['gis-vector-raster-topology'],
  concepts: [
    { title: 'A grid is a sampled surface', text: 'A digital elevation model stores ground or surface heights associated with regularly spaced locations. Some products describe bare ground. Other surface models include features above the ground, such as trees or buildings. The vertical reference gives meaning to each height.' },
    { title: 'A height difference has a horizontal distance', text: 'Slope compares how much height changes with how far you move horizontally. A 10 m rise over 20 m is steeper than a 10 m rise over 100 m. A ridge matters to visibility because it can sit above a straight viewing line between two locations.' },
    { title: 'The grid omits some detail', text: 'A small ridge can fall between cells. Values between recorded samples can be estimated by interpolation, which uses neighbours and an assumption about the surface. A finer output grid can make the surface look smoother. It still relies on the original observations for detail.' },
  ],
  questions: [],
  sources: [gis, elevation],
};

export const fromDistance = {
  id: 'gis-how-we-measure-from-a-distance',
  title: 'How we measure land from a distance',
  summary: 'Follow energy from its source to a mapped reading and distinguish reflected, emitted and returned signals.',
  markdown: true,
  intuition: 'In a dark cave you can look for daylight, or you can clap and listen for the echo. In the first case you use what is already there. In the second you send something out yourself. Instruments that watch the Earth do one or the other.',
  figureAfter: 'An active instrument supplies its own signal',
  conceptFigures: {
    'Incoming energy carries clues': 'reflect-and-emit',
    'A sensor records selected bands and locations': 'bands-as-grids',
  },
  intro: true,
  minutes: 8,
  prerequisites: ['gis-vector-raster-topology'],
  concepts: [
    { title: 'Incoming energy carries clues', text: 'Remote sensing records something about a place from a distance. Sunlight can bounce off water or leaves into a sensor. A warm surface can emit infrared light. These are passive measurements because the instrument receives energy already leaving the scene.' },
    { title: 'An active instrument supplies its own signal', text: 'An active instrument sends out a signal and records what comes back. Radar uses radio waves. Lidar uses pulses of light. The echo can carry information about the distance and the surface that returned it. Air, cloud and viewing direction can affect a reading, depending on the signal.' },
    { title: 'A sensor records selected bands and locations', text: 'A wavelength is the spacing of a repeating wave. A band is a range of wavelengths that a sensor reads together. An image can store separate bands in separate grids. Each grid value refers to a measured patch, and the map places that patch using the instrument position, viewing direction and processing.' },
  ],
  questions: [],
  sources: [sensing, surface],
};

export const labelsAndShapes = {
  id: 'gis-from-observations-to-labels-and-shapes',
  title: 'From observations to labels and 3D shapes',
  summary: 'Distinguish a category inferred from an image from a surface reconstructed from distances or views.',
  markdown: true,
  intuition: 'Sort a bowl of beads by colour and you have made labels. Feel the bowl with your eyes shut and you learn its shape. Images and distance measurements of land lead to the same two kinds of result.',
  conceptFigures: {
    'A classification turns measurements into labels': 'values-to-labels',
    'A point cloud is a collection of positions': 'cloud-of-points',
    'Overlapping images provide another route to shape': 'finger-shift',
  },
  intro: true,
  minutes: 8,
  prerequisites: ['gis-correction-environmental-indices'],
  concepts: [
    { title: 'A classification turns measurements into labels', text: 'A sensor records values. A classification assigns labels, such as water, forest or built surface, to pieces of the map. Two land covers can give similar readings in some bands, and a single pixel can contain several covers. A map of change compares evidence about the same place at different times.' },
    { title: 'A point cloud is a collection of positions', text: 'A lidar instrument can use the return time of a pulse to estimate distance. With position and direction information, one return becomes a point in three dimensions. A point cloud stores many such positions. Returns from branches and from the ground can occupy different heights within one patch.' },
    { title: 'Overlapping images provide another route to shape', text: 'A raised finger appears in a different place against a distant background when seen by the left eye and by the right eye. Overlapping camera views show a similar shift. Photogrammetry uses the viewpoints and matching image details to estimate where those details are in three dimensions.' },
  ],
  questions: [],
  sources: [gis, sensing, lidar],
};

export const reliableProducts = {
  id: 'gis-what-makes-a-map-reusable',
  title: 'What makes a map reusable',
  summary: 'Connect data quality and provenance to the different representations people retrieve.',
  markdown: true,
  intuition: 'A tin without a label may hold soup or dog food. The contents are the same as before the label fell off, but nobody dares to use them. A map without its notes is that tin.',
  conceptFigures: {
    'A map layer carries uncertainty': 'three-map-errors',
    'Metadata records the history and meaning': 'label-on-the-tin',
    'The viewing copy and the analysis data serve distinct needs': 'looking-or-measuring',
  },
  intro: true,
  minutes: 7,
  prerequisites: ['gis-spatial-indexing-queries', 'gis-classification-change-detection'],
  concepts: [
    { title: 'A map layer carries uncertainty', text: 'A road can be drawn slightly to one side of its surveyed location. A patch can be assigned the wrong land-cover class. A region can have gaps in coverage. Those are different quality limitations. Independent reference observations help describe the size of errors and where they occur.' },
    { title: 'Metadata records the history and meaning', text: 'Metadata describes the data. It can identify the source, acquisition date, coordinate and height references, cell size, and processing history. Those records let someone judge whether two layers can be combined and how a product was made.' },
    { title: 'The viewing copy and the analysis data serve distinct needs', text: 'A web map can retrieve small tiles around a view. An analyst may need individual geographic objects or a grid with original units and missing-data flags. Publication connects each representation to its source and makes clear which values are suitable for measurement.' },
  ],
  questions: [],
  sources: [metadata, tiles],
};
