# Fieldbook — Batch 6 Research and Curriculum Architecture

**Document Status:** Preflight Research, Curriculum Coverage & Instructional Design Specification  
**Target Audience:** Autonomous Course Implementation Agents (Codex T3), Lab Engineers, and Technical QA Reviewers  
**Research Baseline Date:** December 2026  
**Scope:** Five Batch 6 Courses — (1) Computer Graphics & Visualization (`gfx`), (2) GIS, Remote Sensing & Geospatial Engineering (`gis`), (3) Embedded & Real-Time Systems (`emb`), (4) Scientific & High-Performance Computing (`hpc`), (5) Linux & Operating Systems (`os`)  
**Repository Access Note:** Direct repository inspection was not available during this preflight. All cross-references to the 29 existing Fieldbook courses are denoted `[XREF: <Course Name> — <Topic>]` and must be resolved to exact lesson slugs by the T3 integration lead.

---

## 1. Executive Summary

Batch 6 completes Fieldbook's core systems, spatial, visual, and computational engineering stack by introducing five high-rigor disciplines:

| Course | Slug | Structure | Estimated Study Time | Primary Technical Stack |
| :--- | :--- | :--- | :--- | :--- |
| **Computer Graphics & Visualization** | `gfx` | 3 Groups, 7 Units, 18 Lessons | ~23–27 hrs | TypeScript, Three.js (`r187`), WebGL2 / WebGPU, WGSL/GLSL |
| **GIS, Remote Sensing & Geospatial Engineering** | `gis` | 3 Groups, 7 Units, 18 Lessons | ~23–27 hrs | GDAL (`3.13`), PROJ (`9.8`), QGIS (`4.4` / `3.44` LTR), PostGIS (`3.7`), CesiumJS |
| **Embedded & Real-Time Systems** | `emb` | 3 Groups, 7 Units, 18 Lessons | ~24–28 hrs | C11/C17, C++20 (embedded subset), ARM Cortex-M, FreeRTOS / Zephyr, Embedded Linux |
| **Scientific & High-Performance Computing** | `hpc` | 3 Groups, 6 Units, 16 Lessons | ~20–24 hrs | Python/NumPy, C++20, OpenMP `6.0`, MPI `5.0`/`4.1`, CUDA/SYCL concepts, HDF5/Zarr |
| **Linux & Operating Systems** | `os` | 3 Groups, 7 Units, 18 Lessons | ~22–26 hrs | POSIX/OS principles, Linux Kernel `6.12`/`6.18` LTS (`7.3` stable), `systemd`, `eBPF`/`perf` |

**Key Architectural & Research Highlights:**
* **Verified Late-2026 Baseline:** All technology versions were verified against December 2026 releases: W3C WebGPU (Nov 2026 Candidate Recommendation Draft, supported across all four major browser engines), Three.js `r187` (Oct 2026), GDAL `3.13.3` (Aug 2026), QGIS `4.4.0` / `3.44` LTR (Nov 2026), PostGIS `3.7.0` (Oct 2026), OpenMP `6.0` (Nov 2024), MPI `5.0` (June 2025, standard ABI), and Linux `6.12`/`6.18` LTS (`7.3` latest stable; `5.10`/`5.15` EOL Dec 1, 2026).
* **Strict Non-Duplication Boundaries:** Carefully fences `hpc` against existing *Numerical Methods* and *Concurrency & Parallel Programming*; fences `gis` against *Coordinate Systems & Transformations*, *Database Engineering*, and *EO/IR Engineering*; and fences `os` against *Containerization* and *Security+*.
* **Federated Shared Case Study:** Introduces the unclassified **Cascade Basin Environmental Monitoring Network**—connecting autonomous embedded weather/hydrology nodes (`emb`), Linux edge gateways (`os`), HPC dispersion/hydrology solvers (`hpc`), satellite/LiDAR geospatial analysis (`gis`), and 3D terrain/scalar-field visualization (`gfx`)—applied where educationally authentic without forcing unnatural fits.
* **20 Deterministic Browser-Executable Labs:** Specifies 4 high-leverage interactive labs per course grounded in real mathematical/computational models (MVP matrix pipeline, map projection distortion, RMS/EDF real-time scheduler, Roofline model, virtual-memory page-table/TLB simulator, etc.).

---

## 2. Shared Curriculum Decisions and Prerequisite Map

### 2.1 Instructional Architecture
All five courses adhere to Fieldbook's **Course → Group → Unit → Lesson** hierarchy, progressing through **Foundations**, **Applied**, and **Advanced** groups. Lessons follow Fieldbook's flexible 9-element flow (Orientation $\to$ Intuition $\to$ Technical Concepts + Illustrations $\to$ Math Foundations $\to$ Worked Examples $\to$ Interactive Exploration $\to$ Engineering Applications/Trade-offs $\to$ Knowledge Checks $\to$ Takeaways/References).

### 2.2 Cross-Course Prerequisite & Ownership Map

```text
[Existing: Coordinate Systems] ──► Computer Graphics (gfx) ◄──► GIS & Remote Sensing (gis) [Terrain/3D Tiles]
[Existing: EO/IR & Radar]      ──► GIS & Remote Sensing (gis) [Spectral/LiDAR]
[Existing: Database Eng]       ──► GIS & Remote Sensing (gis) [PostGIS]
[Existing: Concurrency]        ──► Embedded & RTOS (emb) [Synchronization]
                               ├──► Scientific & HPC (hpc) [OpenMP/MPI/GPU]
                               └──► Linux & OS (os) [Scheduling/IPC]
[Existing: Numerical Methods]  ──► Scientific & HPC (hpc) [Solvers/Precision]
[Existing: Containerization]   ◄── Linux & OS (os) [Namespaces/cgroups foundation]
```

### 2.3 Ownership Boundaries for Overlapping Topics

| Overlapping Topic | Primary Owner | Secondary / Cross-Referencing Courses | Boundary Rule |
| :--- | :--- | :--- | :--- |
| **3D Coordinate Transforms & Quaternions** | *Coordinate Systems & Transformations* (existing) | `gfx` (MVP pipeline, clip space), `gis` (CRS/datums) | `gfx` focuses on camera/projection/NDC/clip-space math; `gis` focuses on ellipsoids, datums, and map projections. |
| **Geospatial Databases (PostGIS)** | `gis` (spatial joins, topology, raster/PostGIS workflows) | *Database Engineering* (R-Tree/GiST index internals) | `gis` applies PostGIS to spatial analysis and OGC services; cross-refs *Database Engineering* for B-Tree/GiST internals. |
| **SIMD, GPU SIMT & Shared-Memory Threads** | *Concurrency & Parallel Programming* (existing) | `hpc` (OpenMP, MPI, Roofline, domain decomposition), `gfx` (GPU raster/compute pipeline) | `hpc` focuses on numerical kernels, distributed memory (MPI), and Roofline bottleneck analysis, not OS mutexes/lock-free queues. |
| **Floating-Point Error & Numerical Solvers** | *Numerical Methods* (existing) | `hpc` (reproducibility, BLAS/LAPACK, sparse storage) | `hpc` focuses on high-performance execution, cache locality, and parallel reproducibility rather than deriving ODE/root-finding theory. |
| **Linux Namespaces, cgroups & Isolation** | `os` (kernel mechanics of namespaces/cgroups/seccomp) | *Containerization* (existing — Docker/OCI/Kubernetes) | `os` teaches the underlying Linux kernel primitives; *Containerization* owns OCI runtime and orchestration workflows. |
| **Scientific & Uncertainty Visualization** | *UX Design & HCI* (existing — perceptual encoding, cognitive load) | `gfx` (rendering algorithms: marching cubes, ray marching, WebGPU shaders) | `gfx` owns geometric/shader rendering algorithms; cross-refs *UX Design & HCI* for perceptual colormaps and human factors. |

---

## 3. Authoritative Source Inventory

*Accessibility Key: `Public` = freely accessible online; `Paywalled` = commercial textbook or paid standard. Verification Status distinguishes sources inspected via search/documentation snippets in Dec 2026 from canonical references identified by bibliographic record.*

### 3.1 Computer Graphics & Visualization (`gfx`)

| Source ID | Title | Author / Organization | Version / Date | URL | Relevant Sections | Accessibility | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GFX-01` | *Fundamentals of Computer Graphics* | Steve Marschner, Peter Shirley | 5th Ed. (2021) | https://www.routledge.com/Fundamentals-of-Computer-Graphics/Marschner-Shirley/p/book/9780367505035 | Ch. 4–8 (Ray Tracing, Transforms, Pipeline), Ch. 10–14 (Shading, Textures) | Paywalled | Identified |
| `GFX-02` | *Real-Time Rendering* | Tomas Akenine-Möller, Eric Haines, Naty Hoffman, et al. | 4th Ed. (2018) | https://www.realtimerendering.com/ | Ch. 2–5 (Pipeline, Transforms, Shading), Ch. 9 (PBR), Ch. 19 (Acceleration) | Paywalled | Identified |
| `GFX-03` | *Physically Based Rendering: From Theory to Implementation* | Matt Pharr, Wenzel Jakob, Greg Humphreys | 4th Ed. (2023) | https://pbr-book.org/4ed/contents | Radiometry, BRDFs, Ray-Primitive Intersection, Monte Carlo | Public (Open Access) | Identified |
| `GFX-04` | *W3C WebGPU Specification* | W3C GPU for the Web Working Group | Candidate Rec. Draft (Nov 16, 2026) | https://www.w3.org/TR/webgpu/ | Pipeline state, WGSL shaders, compute passes, buffers | Public | Inspected via search snippet |
| `GFX-05` | *Three.js Documentation & Release Notes (`r187`)* | Three.js Contributors | `r187` (`0.187.0`, Oct 30, 2026) | https://threejs.org/docs/ | `WebGPURenderer`, `MeshPhysicalMaterial`, `InstancedMesh`, TSL | Public | Inspected via search snippet |
| `GFX-06` | *The Visualization Toolkit (VTK) Textbook* | Will Schroeder, Ken Martin, Bill Lorensen | 4th Ed. (Open Access PDF) | https://vtk.org/vtk-textbook/ | Scalar/vector fields, Marching Cubes, Volume Ray Casting | Public | Identified |

### 3.2 GIS, Remote Sensing & Geospatial Engineering (`gis`)

| Source ID | Title | Author / Organization | Version / Date | URL | Relevant Sections | Accessibility | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GIS-01` | *Geographic Information Science and Systems* | Paul A. Longley, Michael F. Goodchild, David J. Maguire, David W. Rhind | 4th Ed. (2015) | https://www.wiley.com/en-us/Geographic+Information+Science+and+Systems%2C+4th+Edition-p-9781118676950 | Spatial data models, georeferencing, uncertainty, spatial analysis | Paywalled | Identified |
| `GIS-02` | *Remote Sensing and Image Interpretation* | Thomas Lillesand, Ralph W. Kiefer, Jonathan Chipman | 7th Ed. (2015) | https://www.wiley.com/en-us/Remote+Sensing+and+Image+Interpretation%2C+7th+Edition-p-9781118343289 | Spectral signatures, multispectral/hyperspectral, classification, LiDAR | Paywalled | Identified |
| `GIS-03` | *GDAL / OGR Documentation* | OSGeo / GDAL Contributors | `3.13.3` (Aug 18, 2026) | https://gdal.org/ | Raster/vector abstract models, COG, `gdalwarp`, `ogr2ogr` | Public | Inspected via search snippet |
| `GIS-04` | *PROJ Coordinate Transformation Software* | OSGeo / PROJ Contributors | `9.8.x` (2026) | https://proj.org/ | CRS definitions, WKT2, datum shifts, geodesic calculations | Public | Inspected via search snippet |
| `GIS-05` | *QGIS Documentation & Changelog* | QGIS Project | `4.4.0` (Nov 20, 2026) / `3.44` LTR | https://qgis.org/ | Terrain analysis, COPC point clouds, Processing toolbox | Public | Inspected via search snippet |
| `GIS-06` | *PostGIS Official Documentation* | PostGIS PSC / OSGeo | `3.7.0` (Oct 30, 2026) | https://postgis.net/documentation/ | `geometry` vs. `geography`, spatial joins, MVT, raster | Public | Inspected via search snippet |
| `GIS-07` | *OGC Standards (Simple Features, GeoTIFF, 3D Tiles, OGC API)* | Open Geospatial Consortium (OGC) | Current (2023–2026) | https://www.ogc.org/standards/ | GeoJSON (RFC 7946), COG, OGC API Features, 3D Tiles 1.1 | Public | Identified |

### 3.3 Embedded & Real-Time Systems (`emb`)

| Source ID | Title | Author / Organization | Version / Date | URL | Relevant Sections | Accessibility | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `EMB-01` | *Introduction to Embedded Systems: A Cyber-Physical Systems Approach* | Edward A. Lee, Sanjit A. Seshia | 2nd Ed. (2017) | https://ptolemy.berkeley.edu/books/leeseshia/ | Interrupts, concurrency, real-time scheduling, timing analysis | Public (Open Access PDF) | Identified |
| `EMB-02` | *Real-Time Systems* | Jane W. S. Liu | 1st Ed. (2000) | https://www.pearson.com/en-us/subject-catalog/p/real-time-systems/P200000003344 | RM, EDF, schedulability bounds, priority inheritance/ceiling | Paywalled | Identified |
| `EMB-03` | *Making Embedded Systems* | Elecia White | 2nd Ed. (2024) | https://www.oreilly.com/library/view/making-embedded-systems/9781098151539/ | MMIO, peripherals, state machines, debugging, low power | Paywalled | Identified |
| `EMB-04` | *ARM Cortex-M Architecture Reference & Technical Manuals* | Arm Ltd. | ARMv7-M / ARMv8-M | https://developer.arm.com/documentation | NVIC interrupts, SysTick, memory map, sleep modes | Public | Identified |
| `EMB-05` | *FreeRTOS & Zephyr RTOS Official Documentation* | AWS / Linux Foundation (Zephyr) | Current (2025–2026) | https://www.freertos.org/ ; https://docs.zephyrproject.org/ | Task scheduling, mutex priority inheritance, queues, ISR-safe APIs | Public | Identified |
| `EMB-06` | *Scheduling Algorithms for Multiprogramming in a Hard-Real-Time Environment* | C. L. Liu, James W. Layland | *JACM* 20(1), 1973 | https://dl.acm.org/doi/10.1145/321738.321743 | Rate-Monotonic utilization bound $n(2^{1/n}-1)$, EDF optimality | Paywalled (ACM) | Identified |

### 3.4 Scientific & High-Performance Computing (`hpc`)

| Source ID | Title | Author / Organization | Version / Date | URL | Relevant Sections | Accessibility | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `HPC-01` | *Introduction to High Performance Computing for Scientists and Engineers* | Georg Hager, Gerhard Wellein | 1st Ed. (2010) | https://www.routledge.com/Introduction-to-High-Performance-Computing-for-Scientists-and-Engineers/Hager-Wellein/p/book/9781439811924 | Cache optimization, Roofline, OpenMP, MPI, scaling | Paywalled | Identified |
| `HPC-02` | *Introduction to High-Performance Scientific Computing* | Victor Eijkhout (TACC / UT Austin) | 3rd Ed. (Continuous, 2024+) | https://theartofhpc.com/ | Sparse matrices, BLAS/LAPACK, OpenMP, MPI, parallel I/O | Public (Open Access) | Identified |
| `HPC-03` | *Roofline: An Insightful Visual Performance Model for Multicore Architectures* | Samuel Williams, Andrew Waterman, David Patterson | *CACM* 52(4), 2009 | https://dl.acm.org/doi/10.1145/1498765.1498785 | Operational intensity (FLOPs/byte), memory vs. compute bound | Paywalled (ACM) | Identified |
| `HPC-04` | *OpenMP Application Programming Interface* | OpenMP Architecture Review Board | Version `6.0` (Nov 14, 2024) | https://www.openmp.org/specifications/ | Shared-memory directives, SIMD, target offload | Public | Inspected via search snippet |
| `HPC-05` | *MPI: A Message-Passing Interface Standard* | MPI Forum | Version `5.0` (June 5, 2025) / `4.1` (Nov 2023) | https://www.mpi-forum.org/docs/ | Point-to-point, collectives, non-blocking, MPI-IO, standard ABI | Public | Inspected via search snippet |
| `HPC-06` | *NumPy, HDF5 & Zarr Official Documentation* | NumPy / HDF Group / Zarr Developers | Current (2025–2026) | https://numpy.org/doc/ ; https://zarr.dev/ | Strides, vectorization, chunked parallel scientific I/O | Public | Identified |

### 3.5 Linux & Operating Systems (`os`)

| Source ID | Title | Author / Organization | Version / Date | URL | Relevant Sections | Accessibility | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `OS-01` | *Operating Systems: Three Easy Pieces (OSTEP)* | Remzi H. Arpaci-Dusseau, Andrea C. Arpaci-Dusseau | v1.10 (2023+) | https://pages.cs.wisc.edu/~remzi/OSTEP/ | Virtualization (CPU/Memory), Concurrency, Persistence | Public (Open Access) | Identified |
| `OS-02` | *The Linux Programming Interface* | Michael Kerrisk | 1st Ed. (2010) | https://man7.org/tlpi/ | System calls, processes, signals, pipes, sockets, capabilities | Paywalled (Book); `man7.org` Public | Identified |
| `OS-03` | *Systems Performance: Enterprise and the Cloud* | Brendan Gregg | 2nd Ed. (2020) | https://www.brendangregg.com/systems-performance-2nd-edition-book.html | USE method, CPU/memory/disk/network diagnostics, `perf`, `eBPF` | Paywalled | Identified |
| `OS-04` | *The Linux Kernel Documentation* | Linux Kernel Organization | `6.12`/`6.18` LTS; `7.3` stable (Dec 2026) | https://docs.kernel.org/ | EEVDF scheduler, cgroups v2, namespaces, VFS, procfs | Public | Inspected via search snippet |
| `OS-05` | *systemd Documentation & Man Pages* | systemd Project | Current (2025–2026) | https://www.freedesktop.org/software/systemd/man/ | Units, targets, `journalctl`, resource control (`systemd-run`) | Public | Identified |

---

## 4. Five Course Research Dossiers

### 4.1 Course 1: Computer Graphics & Visualization (`gfx`)
* **Core Scope & Distinction:** Teaches the mathematical and GPU pipeline behind interactive 2D/3D graphics, explicitly distinguishing **photorealistic rendering** (physically based BRDFs, tone mapping, aesthetic lighting) from **scientifically accurate visualization** (perceptually uniform data mapping, exact isosurfaces, un-distorted uncertainty representation).
* **Key Equations & Conventions:**
  * MVP transformation: $\mathbf{p}_{\text{clip}} = \mathbf{P}\mathbf{V}\mathbf{M}\mathbf{p}_{\text{local}}$ followed by perspective divide $\mathbf{p}_{\text{NDC}} = (x/w, y/w, z/w)$.
  * Rendering Equation (Kajiya 1986): $L_o(\mathbf{x}, \omega_o) = L_e(\mathbf{x}, \omega_o) + \int_{\Omega} f_r(\mathbf{x}, \omega_i, \omega_o)\, L_i(\mathbf{x}, \omega_i)\, (\omega_i \cdot \mathbf{n})\, d\omega_i$.
  * Coordinate convention note: OpenGL/WebGL/Three.js use right-handed Y-up with NDC $z \in [-1, 1]$ (WebGL) vs. WebGPU NDC $z \in [0, 1]$ (reversed-Z increasingly standard for depth precision).
* **Common Misconceptions:** Confusing sRGB display values with linear radiance (performing lighting math in sRGB causes crushed midtones); assuming perspective depth buffer values are linear in view-space $z$ (causes Z-fighting at far planes); assuming photorealistic shading improves scientific readability (specular highlights can mask scalar data).
* **Deferred Specialist Topics:** Hardware ray-tracing BVH traversal optimization, global illumination path-tracing denoising, skeletal skinning/IK.

### 4.2 Course 2: GIS, Remote Sensing & Geospatial Engineering (`gis`)
* **Core Scope:** Bridges classical cartography/geodesy (ellipsoids, datums, map projections) with modern computational spatial analysis (PostGIS, GDAL, Cloud-Optimized GeoTIFFs), satellite remote sensing (spectral indices, atmospheric correction, classification), and 3D geospatial data (LiDAR/COPC, photogrammetry, CesiumJS 3D Tiles).
* **Key Equations & Conventions:**
  * Normalized Difference Vegetation Index (NDVI): $\text{NDVI} = \frac{\text{NIR} - \text{Red}}{\text{NIR} + \text{Red}} \in [-1, 1]$.
  * Haversine / Vincenty / Karney geodesic distance on WGS84 ellipsoid ($a = 6{,}378{,}137\text{ m}, f = 1/298.257223563$).
  * Axis-order trap: EPSG:4326 formally defines `(latitude, longitude)`, whereas GeoJSON (RFC 7946) and PostGIS strictly use `(longitude, latitude)` (`X, Y`).
* **Common Misconceptions:** Computing Euclidean distance or area directly in EPSG:4326 (degrees) or Web Mercator (EPSG:3857 — severe area distortion at high latitudes); treating raw Digital Numbers (DN) as surface reflectance without radiometric/atmospheric correction; assuming GPS elevation equals orthometric height above mean sea level (ellipsoidal vs. geoid height $H = h - N$).
* **Deferred Specialist Topics:** Synthetic Aperture Radar (SAR) interferometry (cross-ref *Radar Engineering*), deep-learning foundation models for Earth observation.

### 4.3 Course 3: Embedded & Real-Time Systems (`emb`)
* **Core Scope:** Grounds firmware engineering in hardware reality—memory-mapped I/O, interrupts, DMA, serial buses (UART/SPI/I2C/CAN)—then builds rigorous real-time scheduling theory (RM, EDF, WCET, priority inheritance) and safety/reliability engineering (watchdogs, low-power design, HIL/SIL testing, Embedded Linux trade-offs).
* **Key Equations & Conventions:**
  * Rate-Monotonic (RM) sufficient schedulability bound (Liu & Layland 1973):
    $$U = \sum_{i=1}^{n} \frac{C_i}{T_i} \le n\left(2^{1/n} - 1\right) \xrightarrow{n\to\infty} \ln 2 \approx 0.693$$
  * Earliest-Deadline-First (EDF) necessary & sufficient bound (preemptive uniprocessor, $D_i = T_i$): $U \le 1.0$.
  * Nyquist-Shannon sampling for ADC: $f_s > 2 f_{\max}$ (cross-ref *Digital Signal Processing*).
* **Common Misconceptions:** "Real-time means fast" (false: real-time means *deterministic* adherence to deadlines); using `volatile` in C as a thread synchronization primitive (false: `volatile` prevents compiler elision for MMIO/ISR flags, not atomic RMW or CPU reordering); assuming RM cannot schedule task sets with $U > 0.693$ (false: $0.693$ is a *sufficient* bound, not necessary—exact Response Time Analysis may still prove schedulability).
* **Deferred Specialist Topics:** Formal DO-178C / ISO 26262 certification audits, custom FPGA HDL/Verilog design.

### 4.4 Course 4: Scientific & High-Performance Computing (`hpc`)
* **Core Scope:** Focuses on *executing* scientific workloads accurately and efficiently across modern hardware—floating-point reproducibility, sparse matrix formats (CSR/CSC/COO), BLAS/LAPACK levels, cache blocking, OpenMP `6.0`, MPI `5.0`, GPU acceleration, Roofline performance analysis, and parallel scientific I/O (HDF5/Zarr).
* **Key Equations & Conventions:**
  * Operational (Arithmetic) Intensity: $I = \frac{\text{FLOPs}}{\text{Bytes transferred from DRAM}}$.
  * Roofline Performance Bound: $P \le \min\left(P_{\text{peak}},\; I \times B_{\text{peak}}\right)$, where $P_{\text{peak}}$ is peak FLOP/s and $B_{\text{peak}}$ is peak memory bandwidth (bytes/s).
  * Strong Scaling Efficiency: $E_{\text{strong}}(p) = \frac{T_1}{p \cdot T_p}$; Weak Scaling Efficiency: $E_{\text{weak}}(p) = \frac{T_1}{T_p}$.
* **Common Misconceptions:** Assuming floating-point addition is associative in parallel reductions (false: $(a+b)+c \ne a+(b+c)$ causes non-bitwise-reproducible sums); assuming peak FLOP/s dictates scientific code speed (false: most sparse PDE and stencil codes are memory-bandwidth bound on the Roofline); using Python loops instead of vectorized NumPy/BLAS calls.
* **Deferred Specialist Topics:** Deep CUDA warp-shuffle assembly tuning, exascale interconnect topology (Dragonfly/Fat-Tree) hardware design.

### 4.5 Course 5: Linux & Operating Systems (`os`)
* **Core Scope:** Separates universal OS principles (virtualization of CPU and memory, persistence, isolation, IPC) from concrete Linux kernel implementations (EEVDF scheduler, `mmap`, VFS/inodes, `systemd`, namespaces/cgroups v2, `perf`/`eBPF`), culminating in production diagnostics and restricted-network/non-root engineering workflows.
* **Key Equations & Conventions:**
  * Effective Memory Access Time (EMAT) with TLB hit rate $h$: $\text{EMAT} = h(t_{\text{TLB}} + t_{\text{mem}}) + (1-h)(t_{\text{TLB}} + (k+1)t_{\text{mem}})$ for a $k$-level page table.
  * Linux Kernel LTS baseline: `6.12` LTS and `6.18` LTS (active through Dec 2028); `7.3` latest stable.
* **Common Misconceptions:** "Free RAM in Linux is wasted / low `free` memory in `free -h` means OOM is imminent" (false: Linux aggressively uses unused RAM for the page cache; check `available`, not `free`); confusing Linux threads with a separate kernel primitive (Linux implements both processes and threads as `task_struct` created via `clone()` with different sharing flags); believing `chmod 777` fixes permission issues safely.
* **Deferred Specialist Topics:** Writing production out-of-tree Linux kernel modules, full KVM/QEMU hypervisor internals.

---

## 5. Curriculum Coverage Maps

*(Condensed mastery mapping; every required topic from the Batch 6 prompt is mapped 1:1 to a lesson in Section 6.)*

* **`gfx` (18 Lessons):** Raster/vector & sampling (`gfx-01`), Color spaces (`gfx-02`), Meshes & primitives (`gfx-03`), MVP & camera frustums (`gfx-04`, `gfx-05`), Clipping/culling/rasterization (`gfx-06`), Depth & transparency (`gfx-07`), Textures & antialiasing (`gfx-08`), Shaders (`gfx-09`), Lighting & PBR (`gfx-10`, `gfx-11`), Ray tracing (`gfx-12`), Scene graphs & BVH (`gfx-13`), Animation (`gfx-14`), GPU architecture/instancing/LOD/WebGPU (`gfx-15`, `gfx-16`), Scientific viz: scalar/vector/volume/point-clouds/uncertainty (`gfx-17`, `gfx-18`).
* **`gis` (18 Lessons):** GIS & CRS/datums (`gis-01`, `gis-02`), Projections & geodesics (`gis-03`), Vector/raster/topology (`gis-04`), Spatial indexing/joins (`gis-05`), DEM/terrain/viewshed (`gis-06`, `gis-07`), Tiling & interpolation (`gis-08`), Remote sensing/spectral/resolution (`gis-09`, `gis-10`), Corrections & indices (`gis-11`), Classification & change detection (`gis-12`), LiDAR & photogrammetry (`gis-13`, `gis-14`), Uncertainty (`gis-15`), PostGIS/OGC/GeoTIFF/architecture (`gis-16`, `gis-17`), Scientific & civilian applications (`gis-18`).
* **`emb` (18 Lessons):** MCU vs. MPU & CPU/MMIO (`emb-01`, `emb-02`), Flash/RAM/memory mgmt (`emb-03`), GPIO & ADC/DAC (`emb-04`), Timers/PWM (`emb-05`), Interrupts/polling/DMA (`emb-06`, `emb-07`), UART/SPI/I2C/CAN (`emb-08`, `emb-09`), Bare-metal & firmware architecture (`emb-10`), RTOS & real-time taxonomy (`emb-11`), RM/EDF/WCET/schedulability (`emb-12`, `emb-13`), Priority inversion & jitter (`emb-14`), Watchdogs/power/safety (`emb-15`, `emb-16`), HIL/SIL/debugging (`emb-17`), Embedded Linux (`emb-18`).
* **`hpc` (16 Lessons):** Scientific workflows & models (`hpc-01`), Floating-point & reproducibility (`hpc-02`), Complexity & dense/sparse structures (`hpc-03`, `hpc-04`), Vectorization, cache & BLAS/LAPACK (`hpc-05`, `hpc-06`), CPU/GPU/SIMD architectures (`hpc-07`), OpenMP shared memory (`hpc-08`), MPI distributed memory (`hpc-09`), Domain decomposition & load balancing (`hpc-10`), GPU acceleration (`hpc-11`), Strong/weak scaling & Roofline (`hpc-12`, `hpc-13`), Parallel I/O & formats (`hpc-14`), Clusters, Slurm & profiling (`hpc-15`), Verification, convergence & hardware trade-offs (`hpc-16`).
* **`os` (18 Lessons):** OS abstractions, user/kernel, syscalls & boot (`os-01`, `os-02`), Processes, threads & lifecycles (`os-03`), CPU scheduling & context switching (`os-04`), Virtual memory, paging & page faults (`os-05`, `os-06`), Heap/stack/mmap/swapping (`os-07`), Filesystems, inodes & FDs (`os-08`), Buffered I/O, devices & interrupts (`os-09`, `os-10`), IPC: pipes/signals/sockets (`os-11`), Permissions, users & capabilities (`os-12`), Namespaces & cgroups (`os-13`), `systemd` & shell scripting (`os-14`), Resource monitoring & diagnostics (`os-15`), Kernel tracing (`perf`/`eBPF`) (`os-16`), Virtualization & Linux security (`os-17`), Restricted-network & non-root dev environments (`os-18`).

---

## 6. Complete Outlines and Lesson Planning Matrices

### 6.1 Computer Graphics & Visualization (`gfx`)

| Proposed lesson ID | Group/unit | Title | Learning objective | Prerequisites | Difficulty | Duration | Figure/lab | Practice strategy | Source IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `gfx-raster-vector-sampling` | G1 / U1.1 | Raster vs. Vector Graphics, Pixels & Sampling | Distinguish raster and vector representations and explain Nyquist sampling limits in image grids | Basic math | Foundations | 30m | Illustration: Raster pixel grid vs. vector Bezier | Calculate memory footprint of 4K RGBA16F framebuffer | `GFX-01` |
| `gfx-color-spaces-linear` | G1 / U1.1 | Color Spaces, sRGB & Linear Radiance | Convert between sRGB and linear space and explain why lighting math must occur in linear space | `gfx-raster-vector-sampling` | Foundations | 35m | Illustration: sRGB gamma curve vs. linear blending | Diagnose dark-band artifact from sRGB alpha blending | `GFX-01`, `GFX-02` |
| `gfx-primitives-meshes` | G1 / U1.2 | Geometric Primitives, Indexed Meshes & Normals | Construct indexed triangle meshes with vertex attributes and compute face/vertex normals | `gfx-raster-vector-sampling` | Foundations | 35m | Illustration: Indexed vertex buffer & winding order | Compute surface normal via cross product for triangle | `GFX-01`, `GFX-05` |
| `gfx-coordinate-spaces-mvp` | G1 / U1.2 | Coordinate Spaces & the MVP Transformation Pipeline | Transform vertices through Local, World, View, Clip, and NDC spaces using 4x4 matrices | `gfx-primitives-meshes`; `[XREF: Coord Systems]` | Foundations | 45m | **Lab `LAB-GFX-01`:** Interactive MVP & Frustum Pipeline | Trace a 3D point through $\mathbf{P}\mathbf{V}\mathbf{M}$ matrices | `GFX-01`, `GFX-02` |
| `gfx-cameras-projections-frustums` | G1 / U1.2 | Orthographic vs. Perspective Projection & Cameras | Derive orthographic and perspective projection matrices and analyze viewing frustum bounds | `gfx-coordinate-spaces-mvp` | Foundations | 40m | Reuse `LAB-GFX-01` (Frustum mode) | Choose FOV and near/far planes to avoid Z-fighting | `GFX-01`, `GFX-02` |
| `gfx-clipping-culling-rasterization` | G2 / U2.1 | Clipping, Back-Face Culling & Rasterization | Trace triangle rasterization using edge functions and barycentric attribute interpolation | `gfx-cameras-projections-frustums` | Applied | 45m | Illustration: Barycentric coordinates & top-left fill rule | Compute barycentric weights for pixel inside triangle | `GFX-01`, `GFX-02` |
| `gfx-depth-buffers-transparency` | G2 / U2.1 | Depth Buffers, Z-Fighting & Alpha Transparency | Explain non-linear depth precision, reversed-Z, and back-to-front sorting for transparency | `gfx-clipping-culling-rasterization` | Applied | 35m | Illustration: Non-linear $1/z$ depth distribution | Fix Z-fighting and transparent sorting artifact in Three.js | `GFX-02`, `GFX-05` |
| `gfx-textures-filtering-aa` | G2 / U2.1 | Texture Mapping, Mipmaps, Filtering & Antialiasing | Mitigate texture and edge aliasing using mipmapping, anisotropic filtering, MSAA, and FXAA/TAA | `gfx-clipping-culling-rasterization` | Applied | 40m | Illustration: Mipmap pyramid & trilinear interpolation | Select filtering & AA strategy for high-frequency terrain | `GFX-01`, `GFX-02` |
| `gfx-shaders-vertex-fragment` | G2 / U2.2 | Programmable Pipelines: Vertex & Fragment Shaders | Author vertex and fragment shaders (WGSL/GLSL/TSL) passing interpolated varyings | `gfx-textures-filtering-aa` | Applied | 45m | **Lab `LAB-GFX-02`:** Live Shader & Lighting Sandbox | Write procedural elevation-band fragment shader | `GFX-04`, `GFX-05` |
| `gfx-lighting-phong-blinn` | G2 / U2.2 | Local Lighting Models: Lambert, Phong & Blinn-Phong | Implement diffuse and specular shading using surface normals, light vectors, and view vectors | `gfx-shaders-vertex-fragment` | Applied | 40m | Reuse `LAB-GFX-02` (Blinn-Phong mode) | Compare Phong vs. Blinn-Phong specular highlight | `GFX-01`, `GFX-02` |
| `gfx-pbr-materials` | G2 / U2.2 | Physically Based Rendering (PBR) & Energy Conservation | Apply metallic-roughness microfacet BRDFs (GGX, Fresnel, Geometry) for photorealistic rendering | `gfx-lighting-phong-blinn`, `gfx-color-spaces-linear` | Applied | 45m | Reuse `LAB-GFX-02` (PBR mode) | Contrast Blinn-Phong vs. PBR under environment map | `GFX-02`, `GFX-03`, `GFX-05` |
| `gfx-ray-tracing-fundamentals` | G3 / U3.1 | Ray Tracing Fundamentals & the Rendering Equation | Compute ray-sphere/triangle intersections and explain recursive reflection, refraction, and shadows | `gfx-pbr-materials` | Advanced | 45m | **Lab `LAB-GFX-03`:** Interactive 2D/3D Ray & BVH Tracer | Trace primary + shadow + reflection ray bounce | `GFX-01`, `GFX-03` |
| `gfx-scene-graphs-bvh` | G3 / U3.1 | Scene Graphs & Spatial Acceleration (BVH, Octrees) | Organize hierarchical transforms and accelerate ray/frustum queries with BVHs | `gfx-ray-tracing-fundamentals` | Advanced | 40m | Reuse `LAB-GFX-03` (BVH overlay) | Compare $O(N)$ brute-force vs. $O(\log N)$ BVH traversal | `GFX-02`, `GFX-03` |
| `gfx-animation-interpolation` | G3 / U3.1 | Keyframe Animation, Splines & Quaternion Slerp | Interpolate positions and rotations smoothly without gimbal lock | `gfx-scene-graphs-bvh`; `[XREF: Coord Systems]` | Advanced | 35m | Illustration: Euler gimbal lock vs. quaternion Slerp | Implement smooth camera fly-through spline | `GFX-01`, `GFX-05` |
| `gfx-gpu-architecture-perf` | G3 / U3.2 | GPU Rendering Architecture, Instancing & LOD | Eliminate draw-call bottlenecks using GPU instancing, frustum culling, and geometric LOD | `gfx-scene-graphs-bvh`; `[XREF: Concurrency]` | Advanced | 45m | Illustration: Draw-call CPU bound vs. instanced GPU | Optimize 50,000 sensor markers using `InstancedMesh` | `GFX-02`, `GFX-05` |
| `gfx-webgl-webgpu-apis` | G3 / U3.2 | Modern Graphics APIs: WebGL2 vs. WebGPU & Compute | Compare WebGL2 state-machine rendering with WebGPU explicit pipelines and compute shaders | `gfx-gpu-architecture-perf` | Advanced | 40m | Illustration: WebGL2 global state vs. WebGPU pipeline | Port a vertex-buffer pass to Three.js `WebGPURenderer` | `GFX-04`, `GFX-05` |
| `gfx-sciviz-fields-volumes` | G3 / U3.3 | Scientific Visualization: Scalar/Vector Fields & Volumes | Render contours (Marching Squares/Cubes), streamlines, and ray-marched volumetric fields | `gfx-shaders-vertex-fragment` | Advanced | 45m | **Lab `LAB-GFX-04`:** Scientific Field & Isosurface Explorer | Contrast photorealistic shading vs. accurate isolines | `GFX-06` |
| `gfx-pointclouds-terrain-uncertainty` | G3 / U3.3 | Large-Scale Terrain, Point Clouds & Visual Uncertainty | Visualize multi-resolution terrain/point clouds while encoding measurement uncertainty honestly | `gfx-sciviz-fields-volumes`, `gfx-gpu-architecture-perf`; `[XREF: UX & HCI]` | Advanced | 40m | Illustration: Terrain LOD + uncertainty glyph overlay | Audit a 3D engineering viz for perceptual distortion | `GFX-06`, `GFX-05` |

### 6.2 GIS, Remote Sensing & Geospatial Engineering (`gis`)

| Proposed lesson ID | Group/unit | Title | Learning objective | Prerequisites | Difficulty | Duration | Figure/lab | Practice strategy | Source IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `gis-fundamentals-spatial-thinking` | G1 / U1.1 | GIS Architecture & Spatial Data Thinking | Distinguish discrete object (vector) and continuous field (raster) models of geographic phenomena | None | Foundations | 30m | Illustration: Layered GIS data stack | Select vector vs. raster for 6 environmental datasets | `GIS-01` |
| `gis-earth-models-datums-crs` | G1 / U1.1 | Earth Models, Datums & Coordinate Reference Systems | Differentiate geoid, ellipsoid (WGS84/NAD83), datum shifts, and EPSG/WKT2 CRS definitions | `gis-fundamentals-spatial-thinking`; `[XREF: Coord Systems]` | Foundations | 40m | Illustration: Geoid vs. ellipsoid vs. terrain ($H = h - N$) | Diagnose 100m offset from datum mismatch in PROJ | `GIS-01`, `GIS-04` |
| `gis-map-projections-geodesics` | G1 / U1.1 | Map Projections, Distortion & Geodesic Calculations | Analyze conformal, equal-area, and equidistant distortions and compute ellipsoidal geodesics | `gis-earth-models-datums-crs` | Foundations | 45m | **Lab `LAB-GIS-01`:** Interactive Projection & Tissot Indicatrix | Compare Web Mercator vs. Albers area error at 60°N | `GIS-01`, `GIS-04` |
| `gis-vector-raster-topology` | G1 / U1.2 | Vector Geometry, Topology & Raster Grids | Validate simple features (points, lines, polygons), topological rules, and raster affine geotransforms | `gis-map-projections-geodesics` | Foundations | 40m | Illustration: Self-intersecting polygon & affine transform | Fix invalid polygon topology and inspect GeoTIFF tags | `GIS-01`, `GIS-03`, `GIS-07` |
| `gis-spatial-indexing-queries` | G1 / U1.2 | Spatial Indexing, Joins & Geometric Operations | Execute bounding-box filters, spatial joins, buffers, and overlays efficiently | `gis-vector-raster-topology`; `[XREF: Database Eng]` | Foundations | 45m | Illustration: 2-phase MBR filter + exact DE-9IM test | Write PostGIS spatial join counting sensors per watershed | `GIS-01`, `GIS-06` |
| `gis-dems-terrain-analysis` | G2 / U2.1 | Digital Elevation Models (DEMs) & Terrain Analysis | Derive slope, aspect, hillshade, and hydrological flow direction from raster DEMs | `gis-vector-raster-topology` | Applied | 40m | **Lab `LAB-GIS-02`:** Interactive DEM Terrain & Viewshed Lab | Compute 3x3 Horn slope/aspect on synthetic elevation grid | `GIS-01`, `GIS-05` |
| `gis-los-viewshed-analysis` | G2 / U2.1 | Line-of-Sight & Viewshed Analysis | Compute terrain-occluded line-of-sight profiles and viewsheds accounting for Earth curvature | `gis-dems-terrain-analysis` | Applied | 40m | Reuse `LAB-GIS-02` (Viewshed mode) | Site a solar telemetry relay tower for max coverage | `GIS-01`, `GIS-05` |
| `gis-tiling-interpolation` | G2 / U2.1 | Map Tiling, Pyramids & Spatial Interpolation | Build XYZ/COG multiresolution pyramids and interpolate point samples via IDW and Kriging | `gis-dems-terrain-analysis`; `[XREF: Prob & Stats]` | Applied | 45m | Illustration: Quadtree tile pyramid & IDW vs. Kriging | Interpolate sparse rain-gauge network to 100m grid | `GIS-01`, `GIS-03` |
| `gis-remote-sensing-physics` | G2 / U2.2 | Remote Sensing Fundamentals: Passive & Active Sensing | Contrast passive optical/thermal sensing with active LiDAR/SAR and electromagnetic interaction | `[XREF: EO/IR Engineering]` | Applied | 35m | Illustration: Atmospheric transmission windows | Select sensor modality for cloud-covered forest monitoring | `GIS-02` |
| `gis-spectral-signatures-resolution` | G2 / U2.2 | Multispectral/Hyperspectral Imagery & 4 Resolutions | Interpret spectral signatures and trade off spatial, spectral, temporal, and radiometric resolution | `gis-remote-sensing-physics` | Applied | 40m | **Lab `LAB-GIS-03`:** Multispectral Band & Index Explorer | Identify healthy vegetation, water, and bare soil spectra | `GIS-02` |
| `gis-correction-environmental-indices` | G2 / U2.2 | Radiometric/Atmospheric Correction & Spectral Indices | Convert DN to surface reflectance and compute NDVI, NDWI, and NBR environmental indices | `gis-spectral-signatures-resolution` | Applied | 45m | Reuse `LAB-GIS-03` (NDVI/NDWI/NBR calculator) | Quantify post-wildfire burn severity using dNBR | `GIS-02`, `GIS-03` |
| `gis-classification-change-detection` | G3 / U3.1 | Image Classification, Segmentation & Change Detection | Apply supervised/unsupervised land-cover classification and multi-temporal change detection | `gis-correction-environmental-indices`; `[XREF: AI & ML]` | Advanced | 45m | Illustration: Confusion matrix & Producer's/User's accuracy | Detect 5-year riparian deforestation with accuracy report | `GIS-02` |
| `gis-lidar-point-clouds` | G3 / U3.1 | LiDAR, Point Clouds (LAS/COPC) & Canopy Models | Process multi-return LiDAR into bare-earth DTM and Canopy Height Model (CHM) | `gis-dems-terrain-analysis`, `gis-remote-sensing-physics` | Advanced | 45m | **Lab `LAB-GIS-04`:** LiDAR Return & Point-Cloud Slicer | Classify ground vs. vegetation returns in COPC dataset | `GIS-02`, `GIS-05` |
| `gis-photogrammetry-3d` | G3 / U3.1 | Photogrammetry & Structure-from-Motion (SfM) 3D | Explain bundle adjustment, ground control points (GCPs), and orthomosaic generation | `gis-lidar-point-clouds` | Advanced | 40m | Illustration: Stereo epipolar geometry & orthorectification | Evaluate GCP placement impact on archaeological 3D model | `GIS-02` |
| `gis-uncertainty-data-quality` | G3 / U3.2 | Geospatial Uncertainty, Error Propagation & MAUP | Quantify positional/attribute RMSE and diagnose the Modifiable Areal Unit Problem (MAUP) | `gis-spatial-indexing-queries`, `gis-classification-change-detection` | Advanced | 35m | Illustration: Positional error ellipse & MAUP aggregation | Compute RMSE for georeferenced historical survey map | `GIS-01` |
| `gis-databases-formats-ogc` | G3 / U3.2 | Geospatial Databases, Formats & OGC Standards | Architect data pipelines using PostGIS, GeoJSON, Cloud-Optimized GeoTIFF (COG), and OGC APIs | `gis-spatial-indexing-queries`, `gis-tiling-interpolation` | Advanced | 40m | Illustration: HTTP Range-request COG streaming | Serve PostGIS vector tiles (MVT) to web client | `GIS-03`, `GIS-06`, `GIS-07` |
| `gis-web-3d-architecture` | G3 / U3.2 | Geospatial Application Architecture & CesiumJS 3D | Design scalable web-mapping and 3D globe architectures using 3D Tiles and vector tile servers | `gis-databases-formats-ogc`; `gfx` rec. | Advanced | 40m | Illustration: Full-stack GIS tile/query architecture | Integrate PostGIS + COG + CesiumJS 3D terrain viewer | `GIS-06`, `GIS-07` |
| `gis-scientific-civilian-apps` | G3 / U3.2 | Civilian & Scientific Geospatial Engineering Synthesis | Synthesize remote sensing, terrain, and spatial DB workflows for conservation and infrastructure | All prior `gis` units | Advanced | 35m | Illustration: End-to-end environmental monitoring pipeline | Design watershed flood-risk & conservation monitoring plan | `GIS-01`, `GIS-02` |

### 6.3 Embedded & Real-Time Systems (`emb`)

| Proposed lesson ID | Group/unit | Title | Learning objective | Prerequisites | Difficulty | Duration | Figure/lab | Practice strategy | Source IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `emb-architecture-mcu-mpu` | G1 / U1.1 | Embedded Architecture: Microcontrollers vs. Microprocessors | Select MCUs vs. MPUs based on determinism, BOM cost, power, and peripheral integration | Basic C/C++ | Foundations | 30m | Illustration: MCU SoC block diagram vs. MPU + external RAM | Choose MCU vs. MPU for solar weather node vs. gateway | `EMB-01`, `EMB-03` |
| `emb-cpu-registers-mmio` | G1 / U1.1 | CPU Execution, Registers & Memory-Mapped I/O (MMIO) | Manipulate hardware registers safely in C/C++ using bitmasks and `volatile` pointers | `emb-architecture-mcu-mpu` | Foundations | 40m | Illustration: Cortex-M address space & bitfield register | Write C bit-set/clear macros for simulated peripheral | `EMB-03`, `EMB-04` |
| `emb-memory-flash-ram-nvm` | G1 / U1.1 | Flash, SRAM, Linker Scripts & Embedded Memory | Explain `.text`, `.data`, `.bss`, stack/heap layout, and avoid dynamic fragmentation in firmware | `emb-cpu-registers-mmio` | Foundations | 40m | Illustration: Flash-to-SRAM startup copy & linker map | Diagnose stack overflow from oversized local array | `EMB-03`, `EMB-04` |
| `emb-gpio-adc-dac` | G1 / U1.2 | GPIO, Digital Signals, ADC & DAC Interfaces | Configure pull-up/down GPIO, debounce switches, and compute ADC quantization/sampling rates | `emb-cpu-registers-mmio`; `[XREF: DSP]` | Foundations | 40m | **Lab `LAB-EMB-01`:** Virtual GPIO, ADC & PWM Workbench | Convert 12-bit ADC reading to physical °C with calibration | `EMB-01`, `EMB-03` |
| `emb-timers-counters-pwm` | G1 / U1.2 | Hardware Timers, Counters & Pulse-Width Modulation | Configure prescalers, auto-reload registers, and PWM duty cycles for motor/actuator control | `emb-gpio-adc-dac` | Foundations | 35m | Reuse `LAB-EMB-01` (PWM & timer mode) | Calculate prescaler & ARR for 20 kHz PWM at 72 MHz clock | `EMB-03`, `EMB-04` |
| `emb-interrupts-polling-latency` | G2 / U2.1 | Polling vs. Interrupts, NVIC & Interrupt Latency | Minimize ISR execution time, calculate worst-case interrupt latency, and defer work safely | `emb-timers-counters-pwm` | Applied | 45m | **Lab `LAB-EMB-02`:** Interrupt Latency & ISR Preemption Sim | Refactor blocking UART polling into ISR + ring buffer | `EMB-01`, `EMB-04` |
| `emb-dma-zero-copy` | G2 / U2.1 | Direct Memory Access (DMA) & Zero-Copy Buffers | Offload high-rate ADC/SPI transfers from CPU using circular DMA and double buffering | `emb-interrupts-polling-latency` | Applied | 40m | Illustration: CPU-free circular DMA half/full transfer | Size double-buffer DMA for 100 kSPS sensor stream | `EMB-03`, `EMB-04` |
| `emb-buses-uart-spi-i2c` | G2 / U2.2 | Serial Buses: UART, SPI & I2C Timing | Compare framing, clock polarity/phase, pull-up limits, and throughput across UART, SPI, and I2C | `emb-gpio-adc-dac` | Applied | 45m | **Lab `LAB-EMB-03`:** Serial Bus Timing & Protocol Decoder | Decode a captured I2C/SPI transaction waveform | `EMB-03` |
| `emb-can-bus-sensors-actuators` | G2 / U2.2 | CAN Bus, Differential Signaling & Actuator Interfaces | Explain non-destructive CAN arbitration, error frames, and closed-loop sensor/actuator interfacing | `emb-buses-uart-spi-i2c` | Applied | 40m | Illustration: CAN ID arbitration bit-timing diagram | Assign CAN message IDs by safety priority | `EMB-03`, `EMB-01` |
| `emb-bare-metal-firmware-arch` | G2 / U2.2 | Bare-Metal Firmware Architecture & Superloops | Structure deterministic bare-metal firmware using event-driven state machines and HAL layers | `emb-interrupts-polling-latency`, `emb-buses-uart-spi-i2c` | Applied | 35m | Illustration: Superloop + ISR ring-buffer state machine | Design state machine for autonomous irrigation valve | `EMB-03` |
| `emb-rtos-real-time-taxonomy` | G3 / U3.1 | RTOS Fundamentals & Hard/Firm/Soft Real-Time | Differentiate hard, firm, and soft deadlines, periodic vs. aperiodic tasks, and RTOS primitives | `emb-bare-metal-firmware-arch`; `[XREF: Concurrency]` | Advanced | 40m | Illustration: Deadline miss utility curves (Hard/Firm/Soft) | Classify 6 industrial/robotics tasks by real-time class | `EMB-01`, `EMB-02`, `EMB-05` |
| `emb-scheduling-rm-edf` | G3 / U3.1 | Real-Time Scheduling: Rate-Monotonic & EDF | Schedule periodic task sets using RM and EDF and verify utilization bounds | `emb-rtos-real-time-taxonomy` | Advanced | 45m | **Lab `LAB-EMB-04`:** RM & EDF Real-Time Scheduler Lab | Compute RM utilization bound and construct EDF timeline | `EMB-02`, `EMB-06` |
| `emb-wcet-schedulability` | G3 / U3.1 | Worst-Case Execution Time (WCET) & Response-Time Analysis | Perform exact Response-Time Analysis (RTA) and explain cache/pipeline impacts on WCET | `emb-scheduling-rm-edf` | Advanced | 45m | Reuse `LAB-EMB-04` (RTA verification mode) | Prove schedulability of a $U=0.82$ task set via RTA | `EMB-01`, `EMB-02` |
| `emb-priority-inversion-jitter` | G3 / U3.1 | Priority Inversion, Inheritance & Timing Jitter | Prevent unbounded priority inversion with Priority Inheritance/Ceiling and bound release jitter | `emb-wcet-schedulability` | Advanced | 40m | Illustration: Mars Pathfinder priority inversion timeline | Trace Priority Inheritance Protocol on 3-task lock scenario | `EMB-02`, `EMB-05` |
| `emb-watchdogs-fault-safety` | G3 / U3.2 | Watchdogs, Fault Handling & Safety Fundamentals | Design windowed watchdogs, brown-out resets, fail-safe states, and defensive assertions | `emb-bare-metal-firmware-arch`, `emb-priority-inversion-jitter` | Advanced | 35m | Illustration: Windowed watchdog kick window & safe state | Design fault-recovery tree for wind-turbine pitch controller | `EMB-01`, `EMB-03` |
| `emb-power-low-power-modes` | G3 / U3.2 | Power Consumption, Sleep Modes & Energy Budgets | Calculate battery life across active/sleep duty cycles and minimize wake-up energy | `emb-timers-counters-pwm`, `emb-interrupts-polling-latency` | Advanced | 35m | Illustration: Current draw profile (Active vs. Deep Sleep) | Compute 5-year battery budget for remote hydrology node | `EMB-03`, `EMB-04` |
| `emb-hil-sil-debugging` | G3 / U3.2 | HIL/SIL Testing, Logic Analyzers & Instrumentation | Debug timing faults using SWD/JTAG, SWO trace, logic analyzers, and SIL/HIL harnesses | `emb-buses-uart-spi-i2c`, `emb-watchdogs-fault-safety` | Advanced | 40m | Illustration: SIL vs. HIL test loop architecture | Diagnose missed deadline using GPIO toggle + logic trace | `EMB-03` |
| `emb-embedded-linux` | G3 / U3.2 | Embedded Linux, PREEMPT_RT & Hybrid Architectures | Evaluate when to use Embedded Linux + `PREEMPT_RT` vs. bare-metal/RTOS or asymmetric MCU+MPU | `emb-rtos-real-time-taxonomy`; `os` rec. | Advanced | 35m | Illustration: Linux `PREEMPT_RT` vs. FreeRTOS latency | Architect edge gateway combining Linux + Cortex-M co-proc | `EMB-03`, `EMB-05` |

### 6.4 Scientific & High-Performance Computing (`hpc`)

| Proposed lesson ID | Group/unit | Title | Learning objective | Prerequisites | Difficulty | Duration | Figure/lab | Practice strategy | Source IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `hpc-scientific-workflows-models` | G1 / U1.1 | Scientific Computing Workflows & Computational Models | Map continuous physical models to discrete computational kernels and performance budgets | `[XREF: Numerical Methods]` | Foundations | 30m | Illustration: Physics $\to$ Discretization $\to$ Solver $\to$ I/O | Profile a naive Python ODE/PDE loop to locate hot kernel | `HPC-01`, `HPC-02` |
| `hpc-floating-point-reproducibility` | G1 / U1.1 | Floating-Point Precision, Rounding & Reproducibility | Diagnose catastrophic cancellation, non-associativity in parallel sums, and mixed-precision trade-offs | `hpc-scientific-workflows-models` | Foundations | 40m | Illustration: Parallel reduction tree rounding divergence | Apply Kahan summation and compare `fp32` vs. `fp64` drift | `HPC-01`, `HPC-02` |
| `hpc-complexity-dense-structures` | G1 / U1.2 | Computational Complexity & Dense Scientific Data Structures | Analyze time/memory complexity and row-major vs. column-major stride layouts (C vs. Fortran/NumPy) | `hpc-scientific-workflows-models` | Foundations | 35m | Illustration: Row-major vs. column-major cache-line strides | Benchmark row- vs. column-major matrix traversal in NumPy/C++ | `HPC-01`, `HPC-06` |
| `hpc-sparse-matrix-formats` | G1 / U1.2 | Sparse Matrix Representations (COO, CSR, CSC, ELL) | Select sparse storage formats and compute SpMV memory footprint and arithmetic intensity | `hpc-complexity-dense-structures` | Foundations | 45m | **Lab `LAB-HPC-01`:** Sparse Matrix & SpMV Format Explorer | Convert 2D 5-point stencil matrix into CSR arrays | `HPC-02` |
| `hpc-vectorization-cache-locality` | G2 / U2.1 | Vectorized Computation, Cache Blocking & Locality | Eliminate cache thrashing via loop tiling/blocking and NumPy/SIMD vectorization | `hpc-complexity-dense-structures`; `[XREF: Concurrency]` | Applied | 45m | **Lab `LAB-HPC-02`:** Cache Blocking & Memory Stride Sim | Tile a 2D matrix transpose/multiply to fit L1 cache | `HPC-01`, `HPC-06` |
| `hpc-blas-lapack-concepts` | G2 / U2.1 | BLAS Levels 1–3 & LAPACK Linear Algebra Kernels | Distinguish BLAS-1/2/3 operational intensity and delegate dense linear algebra to tuned libraries | `hpc-vectorization-cache-locality` | Applied | 40m | Illustration: BLAS-1 ($O(1)$) vs. BLAS-3 ($O(N)$) intensity | Replace nested matmul loop with `dgemm` / `np.matmul` | `HPC-01`, `HPC-02` |
| `hpc-cpu-gpu-simd-architectures` | G2 / U2.1 | CPU, SIMD & GPU Computational Architectures | Contrast latency-optimized CPUs with throughput-optimized GPUs and HBM memory hierarchies | `hpc-blas-lapack-concepts` | Applied | 35m | Illustration: CPU core/cache vs. GPU SM/HBM die budget | Match 4 scientific kernels to CPU vs. GPU hardware | `HPC-01`, `HPC-02` |
| `hpc-openmp-shared-memory` | G2 / U2.2 | Shared-Memory Parallelism with OpenMP 6.0 | Parallelize numerical loops using OpenMP `parallel for`, `reduction`, scheduling, and NUMA first-touch | `hpc-vectorization-cache-locality`; `[XREF: Concurrency]` | Applied | 45m | Illustration: Static vs. dynamic/guided loop scheduling | Fix NUMA remote-memory penalty using first-touch init | `HPC-01`, `HPC-04` |
| `hpc-mpi-distributed-memory` | G2 / U2.2 | Distributed-Memory Computing with MPI 5.0 | Coordinate multi-node processes using MPI point-to-point, non-blocking (`Isend`/`Irecv`), and collectives | `hpc-openmp-shared-memory` | Applied | 45m | Illustration: Halo exchange & collective `Allreduce` tree | Overlap halo communication with interior stencil compute | `HPC-01`, `HPC-05` |
| `hpc-domain-decomposition-load` | G3 / U3.1 | Domain Decomposition, Communication & Load Balancing | Partition 2D/3D grids (1D slab vs. 2D pencil) to minimize surface-to-volume communication overhead | `hpc-mpi-distributed-memory` | Advanced | 45m | **Lab `LAB-HPC-03`:** Domain Decomposition & Halo Lab | Compare 1D vs. 2D decomposition comm volume on 64 ranks | `HPC-01`, `HPC-02` |
| `hpc-gpu-acceleration-offload` | G3 / U3.1 | GPU Programming, Memory Transfer & Kernel Acceleration | Minimize PCIe/host-device transfer overhead and maximize occupancy in GPU-accelerated kernels | `hpc-cpu-gpu-simd-architectures`, `hpc-openmp-shared-memory` | Advanced | 45m | Illustration: Host-device transfer bottleneck vs. fused kernel | Decide when GPU offload beats multi-core CPU for array size $N$ | `HPC-02`, `HPC-04` |
| `hpc-strong-weak-scaling` | G3 / U3.2 | Strong Scaling, Weak Scaling & Parallel Efficiency | Design and interpret strong and weak scaling benchmarks to diagnose serialization bottlenecks | `hpc-domain-decomposition-load` | Advanced | 40m | Illustration: Ideal vs. real strong/weak scaling curves | Diagnose communication wall from 1–512 rank timing table | `HPC-01`, `HPC-02` |
| `hpc-roofline-bottlenecks` | G3 / U3.2 | Roofline Performance Models & Bottleneck Analysis | Plot kernels on a Roofline chart to classify memory-bound vs. compute-bound regimes | `hpc-blas-lapack-concepts`, `hpc-strong-weak-scaling` | Advanced | 45m | **Lab `LAB-HPC-04`:** Interactive Roofline Model Explorer | Place SpMV, Stencil, and DGEMM on dual-socket Roofline | `HPC-01`, `HPC-03` |
| `hpc-parallel-io-formats` | G3 / U3.2 | High-Performance I/O & Scientific Formats (HDF5/Zarr) | Eliminate I/O bottlenecks using chunked, compressed HDF5/NetCDF/Zarr and collective MPI-IO | `hpc-mpi-distributed-memory` | Advanced | 40m | Illustration: File-per-rank metadata storm vs. collective I/O | Choose chunk shape for 3D climate time-series slicing | `HPC-02`, `HPC-06` |
| `hpc-clusters-slurm-profiling` | G3 / U3.2 | Cluster Architecture, Job Scheduling & Profiling | Submit batch jobs (Slurm concepts), pin ranks/threads, and profile with `perf`/roofline tools | `hpc-roofline-bottlenecks`, `hpc-parallel-io-formats` | Advanced | 35m | Illustration: Compute node NUMA + InfiniBand fabric | Write Slurm batch script for hybrid MPI+OpenMP run | `HPC-01`, `HPC-02` |
| `hpc-verification-reproducibility-tradeoffs` | G3 / U3.2 | Numerical Verification, Convergence & Hardware Trade-Offs | Verify parallel solvers via grid-convergence studies and justify CPU/GPU/cloud hardware selection | All prior `hpc` units; `[XREF: VV&A]` | Advanced | 40m | Illustration: Log-log grid convergence slope ($O(h^2)$) | Verify parallel PDE solver against manufactured solution | `HPC-01`, `HPC-02` |

### 6.5 Linux & Operating Systems (`os`)

| Proposed lesson ID | Group/unit | Title | Learning objective | Prerequisites | Difficulty | Duration | Figure/lab | Practice strategy | Source IDs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `os-abstractions-user-kernel` | G1 / U1.1 | OS Responsibilities, Privilege Rings & User vs. Kernel Space | Explain CPU privilege levels, hardware protection, and why applications cannot access hardware directly | Basic programming | Foundations | 30m | Illustration: User space $\leftrightarrow$ Kernel space boundary | Classify 8 operations as user-space library vs. kernel syscall | `OS-01`, `OS-02` |
| `os-syscalls-boot-init` | G1 / U1.1 | System Calls, Trap Mechanics & Linux Boot Process | Trace a system call trap (`read`/`write`) and the boot sequence (UEFI $\to$ Kernel $\to$ `init`/`systemd`) | `os-abstractions-user-kernel` | Foundations | 40m | Illustration: Syscall trap/return & boot timeline | Inspect syscall trace of `ls` using `strace` output | `OS-01`, `OS-02`, `OS-04` |
| `os-processes-threads-lifecycle` | G1 / U1.2 | Processes, Threads, `fork`/`exec` & Lifecycles | Trace process states (Ready, Running, Blocked, Zombie, Orphan) and Linux `clone()` thread semantics | `os-syscalls-boot-init` | Foundations | 40m | **Lab `LAB-OS-01`:** Process Tree, `fork`/`exec` & State Sim | Diagnose and reap zombie processes in a worker pool | `OS-01`, `OS-02` |
| `os-cpu-scheduling-context-switch` | G1 / U1.2 | CPU Scheduling, Context Switching & Linux EEVDF | Compare FIFO, RR, MLFQ, and Linux's EEVDF scheduler and quantify context-switch overhead | `os-processes-threads-lifecycle` | Foundations | 45m | **Lab `LAB-OS-02`:** CPU Scheduler & Context-Switch Timeline | Compare turnaround & response time under RR vs. EEVDF | `OS-01`, `OS-04` |
| `os-virtual-memory-paging` | G2 / U2.1 | Virtual Memory, Multi-Level Paging & TLB Translation | Translate virtual addresses to physical frames using page tables and compute TLB EMAT | `os-processes-threads-lifecycle` | Applied | 45m | **Lab `LAB-OS-03`:** Virtual Memory, Page Table & TLB Sim | Calculate EMAT for 98% vs. 85% TLB hit rate | `OS-01`, `OS-04` |
| `os-page-faults-mmap-cow` | G2 / U2.1 | Page Faults, Copy-on-Write (CoW) & `mmap` | Trace minor vs. major page faults, `fork()` Copy-on-Write, and memory-mapped file I/O | `os-virtual-memory-paging` | Applied | 40m | Reuse `LAB-OS-03` (Page fault & CoW mode) | Explain why `fork()` of a 10 GB process is fast until write | `OS-01`, `OS-02` |
| `os-heap-stack-swap-oom` | G2 / U2.1 | Process Memory Layout, Memory Pressure, Swap & OOM | Interpret `RSS`, `VSZ`, `PSS`, Linux page cache (`available` vs. `free`), thrashing, and OOM-killer | `os-page-faults-mmap-cow` | Applied | 40m | Illustration: Virtual address space map + `free -h` anatomy | Diagnose whether a server is healthy-cached or OOM-bound | `OS-02`, `OS-03`, `OS-04` |
| `os-filesystems-inodes-fds` | G2 / U2.2 | Filesystems, Inodes, Links & File Descriptors | Trace path resolution through dentries, inodes, hard/soft links, and per-process FD tables | `os-syscalls-boot-init` | Applied | 45m | **Lab `LAB-OS-04`:** Inode, Link & File-Descriptor Explorer | Explain why unlinking an open log file does not free disk | `OS-01`, `OS-02` |
| `os-buffered-io-page-cache` | G2 / U2.2 | Buffered I/O, Page Cache, `fsync` & Direct I/O | Contrast `stdio` buffering, kernel page cache, `O_DIRECT`, and durability semantics of `fsync` | `os-filesystems-inodes-fds`, `os-heap-stack-swap-oom` | Applied | 35m | Illustration: App buffer $\to$ Page cache $\to$ Block device | Fix silent data loss on crash by adding `fsync` + dir sync | `OS-01`, `OS-02` |
| `os-devices-drivers-interrupts` | G2 / U2.2 | Block/Character Devices, Drivers & Interrupt Handling | Explain `/dev` nodes, top-half/bottom-half interrupt handling, and kernel driver abstractions | `os-filesystems-inodes-fds`, `os-syscalls-boot-init` | Applied | 35m | Illustration: Hardware IRQ $\to$ Top-half $\to$ Softirq/workqueue | Distinguish block device (`/dev/nvme0n1`) vs. char (`/dev/tty`) | `OS-01`, `OS-04` |
| `os-ipc-pipes-signals-sockets` | G2 / U2.2 | Interprocess Communication: Pipes, Signals & Sockets | Select pipes, FIFOs, UNIX domain sockets, shared memory, and POSIX signals for IPC | `os-processes-threads-lifecycle`, `os-filesystems-inodes-fds` | Applied | 40m | Illustration: Pipe FD redirection & signal handler safety | Handle `SIGTERM` gracefully for clean service shutdown | `OS-02` |
| `os-permissions-users-capabilities` | G3 / U3.1 | Permissions, Users, Groups & Linux Capabilities | Enforce least privilege using POSIX permissions, ACLs, setuid risks, and fine-grained capabilities | `os-filesystems-inodes-fds`; `[XREF: Security+]` | Advanced | 35m | Illustration: Root monolith vs. `CAP_NET_BIND_SERVICE` | Grant port-80 bind without running daemon as `root` | `OS-02`, `OS-04` |
| `os-namespaces-cgroups` | G3 / U3.1 | Kernel Isolation: Namespaces & Control Groups (cgroups v2) | Explain how PID/mount/net namespaces and cgroups v2 CPU/memory limits power containers | `os-permissions-users-capabilities`, `os-heap-stack-swap-oom`; `[XREF: Containerization]` | Advanced | 45m | Illustration: Host vs. container PID/Mount namespace view | Diagnose container OOMKill caused by cgroups v2 memory.max | `OS-04` |
| `os-systemd-shell-automation` | G3 / U3.1 | Linux Services (`systemd`) & Robust Shell Scripting | Author `systemd` service units with resource limits and write safe, POSIX-aware Bash scripts | `os-ipc-pipes-signals-sockets`, `os-namespaces-cgroups` | Advanced | 40m | Illustration: `systemd` unit dependency & restart graph | Write hardened `systemd` unit with `MemoryMax` & `set -euo` | `OS-05` |
| `os-diagnostics-use-method` | G3 / U3.2 | Resource Monitoring & Production Diagnostics (USE Method) | Diagnose CPU, memory, disk I/O, and network bottlenecks using `vmstat`, `iostat`, `ss`, `/proc` | `os-cpu-scheduling-context-switch`, `os-buffered-io-page-cache` | Advanced | 45m | Illustration: Brendan Gregg USE (Utilization/Saturation/Errors) | Triage 3 realistic Linux incident snapshots | `OS-03` |
| `os-tracing-perf-ebpf` | G3 / U3.2 | Kernel Tracing & Profiling (`strace`, `perf`, `eBPF`) | Identify hot kernel/user functions with `perf` flame graphs and safe `eBPF` tracing concepts | `os-diagnostics-use-method` | Advanced | 40m | Illustration: CPU Flame Graph anatomy | Read a flame graph to isolate lock contention vs. syscall | `OS-03`, `OS-04` |
| `os-virtualization-security` | G3 / U3.2 | Virtualization Fundamentals & Linux Security Hardening | Contrast VMs (KVM) vs. containers and apply `seccomp-bpf` and MAC (SELinux/AppArmor) concepts | `os-namespaces-cgroups`, `os-permissions-users-capabilities` | Advanced | 35m | Illustration: Type-1/KVM hypervisor vs. container kernel share | Choose VM vs. container isolation for untrusted code | `OS-04`, `OS-03` |
| `os-restricted-nonroot-envs` | G3 / U3.2 | Restricted-Network & Non-Root Engineering Environments | Configure user-space toolchains, proxies, rootless containers, and offline mirrors without `sudo` | `os-permissions-users-capabilities`, `os-systemd-shell-automation` | Advanced | 35m | Illustration: Non-root `$HOME/.local` + air-gapped mirror | Build and run a C++/Python service as unprivileged user | `OS-02`, `OS-05` |

---

## 7. Figure and Interactive Lab Specifications

All 20 interactive labs below are deterministic, client-side (TypeScript/Canvas/SVG/WebGL2/WebGPU), and require zero backend infrastructure.

### 7.1 Computer Graphics & Visualization (`gfx`)
1. **`LAB-GFX-01` — Interactive MVP & Frustum Pipeline** (`gfx-coordinate-spaces-mvp`, reused in `gfx-cameras-projections-frustums`)
   * **Purpose:** Demystify 4x4 matrix chaining and perspective frustum clipping.
   * **Controls:** Model T/R/S sliders, Camera position/target, FOV, Near/Far planes, Ortho vs. Perspective toggle.
   * **Visual Outputs:** Split-screen: World-space view (showing camera frustum wireframe) + Camera NDC view + live matrix readout.
   * **Model:** Standard 4x4 homogeneous $\mathbf{P}\mathbf{V}\mathbf{M}$ multiplication and perspective divide.
   * **Assumptions:** Right-handed Y-up coordinate system; displays both WebGL ($[-1,1]$) and WebGPU ($[0,1]$) NDC $z$.
   * **Default & Validation:** Cube at $(0,0,-5)$, FOV $60^\circ$, near $0.5$, far $50$; moving near plane past cube clips front faces; switching to Ortho removes perspective foreshortening.
2. **`LAB-GFX-02` — Live Shader & Lighting Sandbox** (`gfx-shaders-vertex-fragment`, reused in `gfx-lighting-phong-blinn`, `gfx-pbr-materials`)
   * **Purpose:** Compare Blinn-Phong vs. PBR metallic-roughness and linear vs. sRGB lighting.
   * **Controls:** Model toggle (Blinn-Phong / PBR), Roughness, Metallic, Light azimuth/elevation, sRGB-bug toggle.
   * **Visual Outputs:** Real-time shaded sphere/mesh + live BRDF lobe polar plot.
   * **Model:** Blinn-Phong specular + Cook-Torrance GGX PBR BRDF.
   * **Assumptions:** Single directional light + ambient/IBL approximation.
   * **Default & Validation:** Roughness $0.3$, Metallic $0.0$; toggling sRGB-bug visibly crushes midtone gradients; increasing roughness widens specular lobe and lowers peak intensity (energy conservation).
3. **`LAB-GFX-03` — Interactive 2D/3D Ray & BVH Tracer** (`gfx-ray-tracing-fundamentals`, reused in `gfx-scene-graphs-bvh`)
   * **Purpose:** Visualize ray-object intersections, shadow rays, and BVH pruning.
   * **Controls:** Drag camera/light, max bounce depth ($1\dots4$), toggle BVH bounding-box overlay.
   * **Visual Outputs:** 2D top-down ray-bounce diagram + intersection test counter (brute-force vs. BVH).
   * **Model:** Analytic ray-circle/AABB slab intersection + SAH BVH tree.
   * **Assumptions:** 2D planar slice for unambiguous ray-path inspection.
   * **Default & Validation:** 16 primitives; BVH reduces ray-intersection tests by $>60\%$ with identical hit results.
4. **`LAB-GFX-04` — Scientific Field & Isosurface Explorer** (`gfx-sciviz-fields-volumes`)
   * **Purpose:** Contrast photorealistic shading with accurate scalar/vector scientific visualization.
   * **Controls:** Dataset (2D temperature/wind field), toggle Isolines (Marching Squares), Vector arrows, Colormap (Viridis vs. Jet), Phong-shading overlay.
   * **Visual Outputs:** 2D/2.5D scientific field canvas with numeric probe cursor.
   * **Model:** Analytic 2D Gaussian dipole scalar field + gradient vector field + Marching Squares contour extractor.
   * **Assumptions:** Regular $64\times64$ grid.
   * **Default & Validation:** Viridis + isolines accurately reveals both extrema; toggling Jet introduces false luminance bands.

### 7.2 GIS, Remote Sensing & Geospatial Engineering (`gis`)
5. **`LAB-GIS-01` — Interactive Projection & Tissot Indicatrix** (`gis-map-projections-geodesics`)
   * **Purpose:** Make angular, areal, and distance map-projection distortion quantitatively visible.
   * **Controls:** Projection selector (WGS84 Equirectangular, Web Mercator EPSG:3857, Albers Equal-Area, Robinson), click two cities for geodesic vs. rhumb line.
   * **Visual Outputs:** World map with Tissot's indicatrix ellipses + exact geodesic vs. projected distance/area error readout.
   * **Model:** Forward projection equations + Karney/Vincenty WGS84 geodesic solver.
   * **Assumptions:** Simplified coastline vector geometry.
   * **Default & Validation:** Web Mercator shows Greenland area inflated $>10\times$ relative to Africa; Albers Equal-Area preserves indicatrix area across latitudes.
6. **`LAB-GIS-02` — Interactive DEM Terrain & Viewshed Lab** (`gis-dems-terrain-analysis`, reused in `gis-los-viewshed-analysis`)
   * **Purpose:** Demonstrate DEM derivative products and terrain-occluded viewsheds.
   * **Controls:** Mode (Elevation / Slope / Aspect / Hillshade / Viewshed), click to place observer tower, tower height slider ($2\dots50\text{ m}$).
   * **Visual Outputs:** 2D/hillshaded DEM canvas with green (visible) / red (occluded) viewshed overlay + elevation profile cross-section.
   * **Model:** Horn's 3x3 finite-difference slope/aspect + Bresenham/radial LOS ray-marching with curvature drop $d^2/(2R)$.
   * **Assumptions:** Synthetic $128\times128$ Cascade Basin DEM (30m resolution).
   * **Default & Validation:** Raising observer height monotonically increases or maintains visible cell count.
7. **`LAB-GIS-03` — Multispectral Band & Index Explorer** (`gis-spectral-signatures-resolution`, reused in `gis-correction-environmental-indices`)
   * **Purpose:** Teach spectral signatures and band-math index computation.
   * **Controls:** RGB band composite selector (True Color, Color Infrared, SWIR), index formula toggle (NDVI, NDWI, NBR), pixel spectral-curve probe.
   * **Visual Outputs:** Synthetic 6-band Sentinel-2-like scene + reflectance curve (Blue, Green, Red, NIR, SWIR1, SWIR2) at cursor.
   * **Model:** Analytic reflectance profiles for vegetation, water, burn scar, and urban surfaces.
   * **Assumptions:** Surface reflectance already atmospherically corrected ($[0, 1]$).
   * **Default & Validation:** Healthy vegetation yields $\text{NDVI} > 0.6$; open water yields $\text{NDVI} < 0, \text{NDWI} > 0.3$.
8. **`LAB-GIS-04` — LiDAR Return & Point-Cloud Slicer** (`gis-lidar-point-clouds`)
   * **Purpose:** Visualize multi-return LiDAR penetration through forest canopy to bare earth.
   * **Controls:** Cross-section transect drag bar, filter returns (All / First / Last / Ground-classified), toggle DTM vs. CHM profile.
   * **Visual Outputs:** 2D cross-section point-cloud profile colored by return number/classification.
   * **Model:** Synthetic forested slope with 2,500 multi-return points (ground, canopy, building).
   * **Assumptions:** Pre-classified ASPRS class codes.
   * **Default & Validation:** Filtering to Ground returns isolates bare-earth DTM; $\text{CHM} = \text{DSM} - \text{DTM} \ge 0$.

### 7.3 Embedded & Real-Time Systems (`emb`)
9. **`LAB-EMB-01` — Virtual GPIO, ADC & PWM Workbench** (`emb-gpio-adc-dac`, reused in `emb-timers-counters-pwm`)
   * **Purpose:** Connect register-level bit manipulation to physical signals.
   * **Controls:** Virtual register bits (`MODER`, `ODR`, `ARR`, `CCR`), analog input voltage slider ($0\dots3.3\text{ V}$), ADC bit-depth ($8/10/12$-bit).
   * **Visual Outputs:** Virtual LED, oscilloscope PWM waveform, quantized ADC digital count + quantization error readout.
   * **Model:** Exact $D = \lfloor (V_{\text{in}} / V_{\text{ref}}) \cdot (2^N - 1) \rfloor$ and PWM duty $= \text{CCR}/\text{ARR}$.
   * **Assumptions:** Ideal linear ADC without INL/DNL noise.
   * **Default & Validation:** $V_{\text{in}} = 1.65\text{ V}$ at 12-bit yields $\approx 2048$; 50% duty cycle yields square wave.
10. **`LAB-EMB-02` — Interrupt Latency & ISR Preemption Sim** (`emb-interrupts-polling-latency`)
    * **Purpose:** Contrast polling vs. interrupt-driven execution and show nested NVIC preemption.
    * **Controls:** Mode (Polling / Interrupt), IRQ1 & IRQ2 priorities, ISR duration slider, trigger external IRQ button.
    * **Visual Outputs:** Microsecond-scale CPU execution timeline showing main loop, context save, ISR1, ISR2 preemption, and measured response latency.
    * **Model:** Deterministic tick-by-tick ARM Cortex-M NVIC priority preemption simulator.
    * **Assumptions:** Fixed 12-cycle hardware stacking overhead.
    * **Default & Validation:** Higher-priority IRQ preempts lower-priority ISR immediately; long polling loop misses fast pulse.
11. **`LAB-EMB-03` — Serial Bus Timing & Protocol Decoder** (`emb-buses-uart-spi-i2c`)
    * **Purpose:** Train learners to read logic-analyzer waveforms for UART, SPI, and I2C.
    * **Controls:** Protocol selector, payload byte (`0xA5`), UART baud / SPI CPOL-CPHA / I2C 7-bit address + ACK/NACK toggle.
    * **Visual Outputs:** Multi-channel logic-analyzer timing diagram (`TX/RX`, `SCLK/MOSI/CS`, `SCL/SDA`) with annotated frame fields.
    * **Model:** Bit-accurate protocol frame encoder.
    * **Assumptions:** Ideal digital edges (no RC rise-time distortion).
    * **Default & Validation:** I2C START condition shows SDA falling while SCL is high; NACK stops transaction.
12. **`LAB-EMB-04` — RM & EDF Real-Time Scheduler Lab** (`emb-scheduling-rm-edf`, reused in `emb-wcet-schedulability`)
    * **Purpose:** Verify Rate-Monotonic vs. Earliest-Deadline-First schedulability and Response-Time Analysis.
    * **Controls:** Edit 3 periodic tasks $(C_i, T_i)$, switch RM vs. EDF, step timeline.
    * **Visual Outputs:** Gantt execution timeline, Utilization $U$ vs. Liu-Layland bound, exact RTA response times $R_i$, deadline-miss flags.
    * **Model:** Preemptive uniprocessor RM/EDF simulator + iterative RTA $R_i^{k+1} = C_i + \sum_{j \in hp(i)} \lceil R_i^k / T_j \rceil C_j$.
    * **Assumptions:** Zero context-switch overhead, $D_i = T_i$, independent tasks.
    * **Default & Validation:** Task set $(1,4), (2,6), (2,10)$ ($U=0.783$): RM passes RTA despite exceeding $n(2^{1/n}-1)=0.780$; $(2,5), (4,7)$ ($U=0.971$): RM misses deadline while EDF succeeds.

### 7.4 Scientific & High-Performance Computing (`hpc`)
13. **`LAB-HPC-01` — Sparse Matrix & SpMV Format Explorer** (`hpc-sparse-matrix-formats`)
    * **Purpose:** Visualize CSR/CSC/COO arrays and memory savings for sparse matrices.
    * **Controls:** Click cells in $8\times8$ matrix (or load 2D 5-point stencil), switch COO / CSR / CSC view.
    * **Visual Outputs:** Highlighted nonzero pattern + synchronized `values`, `col_idx`, `row_ptr` arrays + byte-size comparison vs. dense.
    * **Model:** Exact CSR/CSC/COO encoder and SpMV step highlighter.
    * **Assumptions:** 64-bit floats (`8 B`) and 32-bit indices (`4 B`).
    * **Default & Validation:** CSR `row_ptr` length is always $N_{\text{rows}} + 1$ with `row_ptr[N] == nnz`.
14. **`LAB-HPC-02` — Cache Blocking & Memory Stride Sim** (`hpc-vectorization-cache-locality`)
    * **Purpose:** Show why row-major traversal and loop tiling drastically reduce cache misses.
    * **Controls:** Traversal mode (Row-major / Column-major / Tiled $4\times4$), cache capacity (4 lines of 4 elements).
    * **Visual Outputs:** Animated 2D matrix access heatmap + live L1 cache-line slots + Hit/Miss ratio counter.
    * **Model:** Deterministic LRU direct/fully-associative L1 cache simulator.
    * **Assumptions:** Simplified 16-element L1 cache for visual clarity.
    * **Default & Validation:** Row-major achieves 75% hit rate (1 miss per 4-element line); column-major drops to 0% hit rate when stride exceeds cache capacity.
15. **`LAB-HPC-03` — Domain Decomposition & Halo Lab** (`hpc-domain-decomposition-load`)
    * **Purpose:** Compare 1D slab vs. 2D checkerboard decomposition communication overhead.
    * **Controls:** Grid size $N \times N$, MPI rank count $P \in \{4, 16, 64\}$, Decomposition (1D Slab vs. 2D Pencil/Block), Halo width $w$.
    * **Visual Outputs:** Color-coded domain grid showing halo ghost cells + exact compute-to-communication ratio bar chart.
    * **Model:** Analytic perimeter-to-area halo byte calculation.
    * **Assumptions:** Uniform 2D stencil workload.
    * **Default & Validation:** At $P=16$, 2D decomposition reduces total halo elements by $\sim 2\times$ compared to 1D slab.
16. **`LAB-HPC-04` — Interactive Roofline Model Explorer** (`hpc-roofline-bottlenecks`)
    * **Purpose:** Train engineers to classify kernels as memory-bound vs. compute-bound.
    * **Controls:** Hardware presets (Dual-Socket CPU / Data-Center GPU), adjust kernel FLOPs and Bytes moved (or pick SpMV / Stencil / DGEMM).
    * **Visual Outputs:** Log-log Roofline plot showing ridge point $I^* = P_{\text{peak}} / B_{\text{peak}}$ and plotted kernel point.
    * **Model:** $P = \min(P_{\text{peak}}, I \cdot B_{\text{peak}})$.
    * **Assumptions:** Single-level DRAM roofline (with optional L2 ceiling toggle).
    * **Default & Validation:** SpMV ($I \approx 0.16\text{ FLOP/B}$) sits firmly under the memory slope; DGEMM ($I > 50$) reaches compute ceiling.

### 7.5 Linux & Operating Systems (`os`)
17. **`LAB-OS-01` — Process Tree, `fork`/`exec` & State Sim** (`os-processes-threads-lifecycle`)
    * **Purpose:** Clarify `fork()` duplication, `exec()` image replacement, `wait()`, zombies, and orphan reparenting.
    * **Controls:** Action buttons (`fork()`, `exec()`, `exit()`, `wait()`, `kill -9`) on selected PID.
    * **Visual Outputs:** Live process tree rooted at PID 1 (`systemd`) with color-coded states (`R`, `S`, `Z`).
    * **Model:** POSIX process lifecycle state machine.
    * **Assumptions:** Single-threaded processes for clarity.
    * **Default & Validation:** Child calling `exit()` before parent `wait()` enters Zombie (`Z`) state; parent exiting first reparents child to PID 1.
18. **`LAB-OS-02` — CPU Scheduler & Context-Switch Timeline** (`os-cpu-scheduling-context-switch`)
    * **Purpose:** Compare scheduling fairness, response time, and context-switch overhead.
    * **Controls:** Policy (FIFO / Round-Robin / EEVDF-style virtual-runtime), time quantum, nice weights, workload preset (CPU-bound + I/O-bound mix).
    * **Visual Outputs:** Gantt execution chart + per-process Turnaround Time, Response Time, and Context Switch count.
    * **Model:** Discrete-tick uniprocessor scheduler simulator.
    * **Assumptions:** Simplified EEVDF virtual-deadline/vruntime model.
    * **Default & Validation:** FIFO exhibits convoy effect (poor response time for short I/O task); RR and EEVDF restore low response time.
19. **`LAB-OS-03` — Virtual Memory, Page Table & TLB Sim** (`os-virtual-memory-paging`, reused in `os-page-faults-mmap-cow`)
    * **Purpose:** Visualize virtual-to-physical address translation, TLB caching, and Copy-on-Write page faults.
    * **Controls:** Enter virtual address (hex), click Read/Write, toggle `fork()` CoW scenario.
    * **Visual Outputs:** Bit-split VPN/Offset diagram, TLB cache table, Page Table Entry (Valid/Dirty/CoW bits), Physical Frame map, and EMAT readout.
    * **Model:** 16-bit pedagogical virtual address space (4KB-equivalent scaled pages) + 4-entry LRU TLB.
    * **Assumptions:** Single-level page table for visual clarity (notes 4/5-level x86-64/ARM64 extension).
    * **Default & Validation:** Writing to a CoW-marked shared page triggers a minor page fault, allocates a new physical frame, and clears the CoW bit.
20. **`LAB-OS-04` — Inode, Link & File-Descriptor Explorer** (`os-filesystems-inodes-fds`)
    * **Purpose:** Separate directory entries, inodes, hard/soft links, and open file descriptions.
    * **Controls:** Commands (`touch`, `ln` hard link, `ln -s` symlink, `open()`, `unlink()`, `close()`).
    * **Visual Outputs:** 3-column linked diagram: Process FD Table $\to$ Open File Description $\to$ Inode Table (with link count & open refcount) + Directory entries.
    * **Model:** POSIX VFS reference-counting model.
    * **Assumptions:** Single filesystem mount.
    * **Default & Validation:** `unlink()` on an open file removes the directory entry and decrements `i_nlink` to 0, but data blocks remain allocated until `close()` drops open refcount to 0.

---

## 8. Assessment and Capstone Strategies

Each course enforces a 4-tier assessment structure mapped directly to Terminal Learning Objectives:
1. **Formative Knowledge Checks (Every Lesson):** 2–4 scenario/calculation questions (e.g., matrix trace, `EXPLAIN`/waveform decoding, Roofline classification) with distractor-specific feedback.
2. **Worked Examples:** Every Applied/Advanced lesson pairs a *naive/broken implementation* (e.g., sRGB blending bug, Web Mercator area error, polling ISR overrun, non-associative parallel sum, zombie leak) with an engineered fix.
3. **Unit-Level Synthesis & Practical Exercises:** 1 applied engineering exercise per unit requiring synthesis across 2–3 lessons.
4. **Cumulative Exam & Capstone Projects:**
   * **`gfx` Capstone:** *Interactive 3D Terrain & Atmospheric Plume Visualizer* — Render a DEM mesh with WebGPU/Three.js, instanced sensor towers, Viridis scalar-field isolines, and uncertainty bounds.
   * **`gis` Capstone:** *Cascade Basin Watershed & Wildfire Risk Assessment* — Combine Sentinel-2 NDVI/dNBR, LiDAR DTM/CHM, PostGIS spatial joins, and a CesiumJS 3D terrain viewer.
   * **`emb` Capstone:** *Autonomous Solar Hydrology Node Firmware* — Design C/C++ MMIO/DMA sensor acquisition, CAN telemetry framing, RM/EDF schedulability proof, watchdog recovery, and a 5-year battery budget.
   * **`hpc` Capstone:** *Parallel 2D Advection-Diffusion Solver* — Implement and profile a tiled/vectorized + OpenMP/MPI solver, plot it on a Roofline chart, verify $O(h^2)$ convergence, and write chunked Zarr/HDF5 output.
   * **`os` Capstone:** *Linux Edge Gateway Hardening & Incident Triage* — Author a cgroups-v2-bounded `systemd` service, diagnose 3 live-style resource incidents (page-cache vs. OOM, FD leak, CPU scheduling saturation), and deploy in a non-root restricted-network environment.

---

## 9. Progressive Engineering Case Studies

### Federated Scenario: *Cascade Basin Environmental Monitoring Network*
Rather than forcing one monolithic scenario onto every lesson, the **Cascade Basin** system serves as a natural cross-course anchor where it genuinely illuminates the engineering domain:
* **`emb` (Field Sensor Nodes):** Solar-powered ARM Cortex-M hydrology/weather nodes sampling river stage & temperature via 12-bit ADC + DMA, communicating over I2C/CAN, and meeting hard real-time sampling deadlines under a 5-year sleep-mode power budget.
* **`os` (Linux Edge Gateways):** Field-deployed Linux gateways running hardened non-root `systemd` daemons, buffering telemetry via `mmap`/page cache, isolating workloads with namespaces/cgroups v2, and diagnosed via `perf`/USE method.
* **`hpc` (Dispersion & Hydrology Solvers):** Cluster-scale 2D/3D numerical models ingesting Cascade Basin observations, using CSR sparse matrices, 2D MPI domain decomposition, Roofline-guided optimization, and parallel Zarr/HDF5 archival.
* **`gis` (Watershed & Satellite Analysis):** Aligning sensor coordinates (WGS84 $\to$ UTM/Albers), computing DEM viewsheds for radio relays, analyzing Sentinel-2 NDVI/dNBR burn scars, and serving PostGIS/COG layers.
* **`gfx` (3D Terrain & Scientific Visualization):** Rendering the Cascade Basin DEM, instanced sensor network, and volumetric/isoline dispersion plumes in Three.js/WebGPU with perceptually accurate colormaps.

*Where standalone scenarios are stronger* (e.g., PBR material spheres in `gfx`, industrial motor PWM/wind-turbine fault trees in `emb`, archaeological photogrammetry in `gis`, orbital propagation/power-grid sparse matrices in `hpc`, and web-server OOM/container triage in `os`), lessons use domain-specific examples directly.

---

## 10. Technical Verification Register

Codex T3 and SME reviewers **must** verify the following high-risk items before publication:

| ID | Course | Item / Equation / Standard | Risk Type | Verification Action |
| :--- | :--- | :--- | :--- | :--- |
| `VER-B6-01` | `gfx` | WebGPU NDC $z \in [0,1]$ vs. WebGL2 NDC $z \in [-1,1]$ & Three.js `r187` `WebGPURenderer` API | Version & Convention | Verify projection matrices and Three.js `r187` `RenderPipeline`/`Timer` deprecations. |
| `VER-B6-02` | `gfx` | Linear vs. sRGB transfer function & PBR energy conservation | Rendering Math | Confirm all PBR shader examples linearize albedo textures before BRDF evaluation. |
| `VER-B6-03` | `gis` | EPSG:4326 `(lat, lon)` vs. GeoJSON/PostGIS `(lon, lat)` axis order | Coordinate Convention | Audit all PostGIS, PROJ, and GeoJSON snippets for axis-order consistency. |
| `VER-B6-04` | `gis` | GDAL `3.13`, PROJ `9.8`, QGIS `4.4`/`3.44` LTR, PostGIS `3.7` CLI/SQL syntax | Version-sensitive | Verify CLI flags and PostGIS function signatures against 2026 docs. |
| `VER-B6-05` | `emb` | Liu & Layland RM bound $n(2^{1/n}-1)$ is *sufficient*, not necessary; RTA is exact | Scheduling Theory | Verify `LAB-EMB-04` test cases distinguish sufficient bound from exact RTA. |
| `VER-B6-06` | `emb` | C `volatile` semantics (MMIO/ISR visibility only — NOT atomic RMW or thread sync) | Hardware/Compiler Pitfall | Ensure zero examples misuse `volatile` for multi-core synchronization. |
| `VER-B6-07` | `hpc` | Roofline ridge point $I^* = P_{\text{peak}}/B_{\text{peak}}$ and units (FLOPs/byte) | Performance Model | Verify numerical examples and `LAB-HPC-04` log-log axis scaling. |
| `VER-B6-08` | `hpc` | OpenMP `6.0` (Nov 2024) & MPI `5.0` (June 2025) standard ABI / API status | Version-sensitive | Keep core code portable to OpenMP 5.x/6.0 and MPI 4.1/5.0. |
| `VER-B6-09` | `os` | Linux `6.12`/`6.18` LTS (`7.3` stable) EEVDF scheduler (replaced CFS in 6.6) | OS Implementation | Do not teach legacy CFS as current default; note CFS $\to$ EEVDF transition. |
| `VER-B6-10` | `os` | Linux `free -h` (`available` vs. `free`) and `unlink()` open-FD inode semantics | Commonly Misstated | Verify `LAB-OS-04` and memory diagnostics lessons match Linux VFS/MM behavior. |

---

## 11. Course-Specific Quality Rubrics

Each course must pass a 10-point quality gate (1–4 scale; minimum 3.5 average, no score of 1):

| Criterion | Pass Standard ($\ge 3$) | Primary Specialist Review Focus |
| :--- | :--- | :--- |
| **1. Technical Accuracy** | 100% verified math, code, protocols, and standards | `gfx`: PBR/projection math; `emb`: RTA/NVIC; `os`: EEVDF/MM |
| **2. API-Independence vs. Idiomatic Practice** | Core principles remain portable while concrete code is idiomatic | `gfx`: Three.js/WebGPU; `gis`: GDAL/PostGIS; `hpc`: OpenMP/MPI |
| **3. Non-Duplication** | Respects boundaries with existing 29 Fieldbook courses | `hpc` vs. *Numerical Methods*/*Concurrency*; `os` vs. *Containerization* |
| **4. Visual & Lab Value** | Every figure/lab teaches a mechanism; all validation cases pass | `gis`: Tissot/viewshed; `hpc`: Roofline/cache; `os`: TLB/inode |
| **5. Accessibility & Clarity** | WCAG 2.2 AA compliant labs/figures; intuition before formalism | `gfx`/`gis`: CVD-safe colormaps in all scientific visualizations |
| **6. Source Traceability** | Claims traceable to `GFX/GIS/EMB/HPC/OS-*` source IDs | Distinguish inspected 2026 docs from paywalled textbooks |

---

## 12. Implementation Recommendations (For Codex T3)

1. **Parallel Workstream Execution:** All five courses are architecturally independent enough for 5 parallel Codex agents, provided shared terminology (`Coordinate Systems`, `SIMD/GPU`, `Namespaces/cgroups`) adheres to Section 2.3.
2. **Reusable Interactive Lab Primitives:** Factor out 3 shared visualization engines across Batch 6:
   * *2D Grid/Canvas Field Engine* (`LAB-GFX-04`, `LAB-GIS-02`, `LAB-GIS-03`, `LAB-HPC-02`, `LAB-HPC-03`).
   * *Deterministic Timeline/Gantt Engine* (`LAB-EMB-02`, `LAB-EMB-03`, `LAB-EMB-04`, `LAB-OS-02`).
   * *Interactive Graph/Table Inspector* (`LAB-HPC-01`, `LAB-OS-01`, `LAB-OS-03`, `LAB-OS-04`).
3. **Repository-Aware Integration Pass:** On T3 startup, inspect `docs/authoring.md` and existing course manifests to map every `[XREF: ...]` placeholder to live lesson slugs and verify exact frontmatter/lab-component schemas.

---

## 13. Deferred Topics, Unresolved Research Gaps and Risks

* **Unresolved Repository Schema:** Exact Fieldbook lesson frontmatter, MDX component tags, and existing lesson slugs must be verified by Codex T3 upon repository access.
* **Paywalled Primary Literature:** Canonical textbooks (`GFX-01/02`, `GIS-01/02`, `EMB-02/03`, `HPC-01`, `OS-02/03`) were identified by bibliographic record rather than full-text inspection; open-access equivalents (`GFX-03/06`, `EMB-01`, `HPC-02`, `OS-01`) and official 2026 documentation were prioritized for verifiable technical details.
* **Fast-Moving APIs:** Three.js (`r187` TSL/WebGPU) and QGIS `4.x` (Qt6 transition, LTR handover in March 2027) are actively evolving; lessons should emphasize stable architectural concepts and pin code blocks to documented late-2026 LTS/stable interfaces.