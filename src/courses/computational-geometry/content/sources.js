const book = (chapter, pages) => ({
  label: 'de Berg et al., Computational Geometry, 3rd ed., ch. ' + chapter + ' (pp. ' + pages + ')',
  url: 'https://link.springer.com/book/10.1007/978-3-540-77974-2',
});
const mit = (lecture, topic) => ({
  label: 'MIT 6.838J/4.214J, Fall 2001, L' + lecture + ' · ' + topic,
  url: 'https://groups.csail.mit.edu/graphics/classes/6.838/F01/handouts/schedule.html',
});
const cgal = (page, topic) => ({
  label: 'CGAL 6.0 · ' + topic,
  url: 'https://doc.cgal.org/6.0/' + page,
});
const shapely = (page, topic) => ({
  label: 'Shapely 2.1.2 · ' + topic,
  url: 'https://shapely.readthedocs.io/en/2.1.2/' + page,
});
const pbrt = (page, topic) => ({
  label: 'Pharr, Jakob and Humphreys, Physically Based Rendering, 4th ed. · ' + topic,
  url: 'https://www.pbr-book.org/4ed/' + page,
});

export const refs = {
  representation: pbrt('Shapes/Spheres', '§6.2 Spheres'),
  triangles: pbrt('Shapes/Triangle_Meshes', '§6.5 Triangle Meshes'),
  bounds: pbrt('Shapes/Basic_Shape_Interface', '§6.1.2 Bounds Ray Intersections'),
  bvh: pbrt('Primitives_and_Intersection_Acceleration/Bounding_Volume_Hierarchies', '§7.3 Bounding Volume Hierarchies'),
  proximity: { label: 'Ericson, Real-Time Collision Detection, §§4.2–4.4, 5.1–5.5 and 7 · Bounds, closest points and intersections', url: 'https://realtimecollisiondetection.net/books/rtcd/toc/' },
  predicates: { label: 'Shewchuk, Adaptive Precision Floating-Point Arithmetic and Fast Robust Geometric Predicates (1997), pp. 305–363 · Author’s overview', url: 'https://www.cs.cmu.edu/~quake/robust.html' },
  kernel: cgal('Kernel_23/classCGAL_1_1Exact__predicates__inexact__constructions__kernel.html', 'Exact predicates and inexact constructions kernel'),
  hull: book(1, '1–17'),
  hullLecture: mit(1, 'Planar hulls'),
  hull3d: book(11, '243–258'),
  overlay: book(2, '19–43'),
  ears: book(3, '45–61'),
  decomposition: mit(4, 'Polygon triangulation'),
  clipping: { label: 'University of Cambridge Computer Graphics and Image Processing · Sutherland–Hodgman clipping, pp. 98–101', url: 'https://www.cl.cam.ac.uk/teaching/1998/CGraphIP/cgip.pdf#page=99' },
  range: book(5, '95–120'),
  location: book(6, '121–146'),
  voronoi: book(7, '147–171'),
  arrangement: book(8, '173–190'),
  delaunay: book(9, '191–218'),
  windows: book(10, '219–241'),
  bsp: book(12, '259–281'),
  motion: book(13, '283–306'),
  quadtree: book(14, '307–322'),
  visibility: book(15, '323–333'),
  topology: mit(11, 'Polyhedra and adjacency'),
  delaunayApi: cgal('Triangulation_2/index.html', '2D Triangulations, Delaunay and constrained Delaunay'),
  boolean: cgal('Boolean_set_operations_2/index.html', 'Regularized Boolean Set-Operations, introduction'),
  minkowski: cgal('Minkowski_sum_2/index.html', '2D Minkowski Sums, polygon sums and offsets'),
  mesh: cgal('Polygon_mesh_processing/index.html', 'Polygon Mesh Processing, orientation and normals'),
  collapse: cgal('Surface_mesh_simplification/index.html', 'Triangulated Surface Mesh Simplification, edge collapse'),
  mesh3: cgal('Mesh_3/index.html', '3D Mesh Generation, domain and mesh criteria'),
  poisson: cgal('Poisson_surface_reconstruction_3/index.html', 'Poisson Surface Reconstruction, input points and normals'),
  contains: shapely('reference/shapely.contains.html', 'contains'),
  covers: shapely('reference/shapely.covers.html', 'covers'),
  simplify: shapely('reference/shapely.simplify.html', 'simplify'),
  shapely: shapely('manual.html', 'User Manual, coordinate systems and constructive methods'),
  strtree: shapely('strtree.html', 'STRtree, query and query_nearest'),
  geos: { label: 'GEOS FAQ · Spatial model and robustness', url: 'https://libgeos.org/usage/faq/' },
  crs: { label: 'EPSG:32632 · WGS 84 / UTM zone 32N, coordinate system', url: 'https://epsg.io/32632' },
  cad: { label: 'Patrikalakis, Maekawa and Cho, Shape Interrogation for Computer Aided Design and Manufacturing, hyperbook · ch. 1 curves and surfaces, ch. 11 offsets', url: 'https://web.mit.edu/hyperbook/Patrikalakis-Maekawa-Cho/' },
  contour: { label: 'scikit-image 0.25.2 · find_contours', url: 'https://scikit-image.org/docs/0.25.x/api/skimage.measure.html#skimage.measure.find_contours' },
  cubes: { label: 'scikit-image 0.25.2 · marching_cubes', url: 'https://scikit-image.org/docs/0.25.x/api/skimage.measure.html#skimage.measure.marching_cubes' },
  asymptotic: { label: 'Nielson and Hamann, The Asymptotic Decider (IEEE Visualization, 1991), pp. 83–91, §2', url: 'https://graphics.stanford.edu/courses/cs164-10-spring/Handouts/paper_p83-nielson.pdf#page=2' },
  nav: { label: 'Recast Navigation · Project and modules', url: 'https://recastnav.com/' },
  berkeley: { label: 'Shewchuk, UC Berkeley CS 274, Spring 2019 · Lectures and reading list', url: 'https://people.eecs.berkeley.edu/~jrs/274s19/' },
};
