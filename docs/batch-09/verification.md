# Batch 9 integration verification

## Primary-source checks

The integration lead inspected the following publication records and documentation on 7 December 2026. These checks establish the edition, scope and specific conventions below. Per-course plans record the broader source inventory, including references inspected only in part.

| Area | Verified finding | Primary source |
| --- | --- | --- |
| SI units | The BIPM lists its 2026 update to the ninth edition of the SI Brochure. Use SI in model inputs and distinguish differences in kelvin from absolute temperatures in kelvin. | [BIPM SI Brochure](https://www.bipm.org/en/publications/si-brochure) |
| Engineering physics | OpenStax sequences mechanics, fluid mechanics, oscillations and waves in volume 1, thermodynamics and electromagnetic waves in volume 2, and optics and modern physics in volume 3. MIT 8.01SC independently covers kinematics, contact forces, work, collisions and fixed-axis rigid-body dynamics. | [OpenStax contents](https://openstax.org/books/university-physics-volume-1/pages/preface), [MIT 8.01SC](https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/) |
| Image processing | OpenCV 4.13.0 documents `filter2D` as correlation. A true convolution requires a flipped kernel and a corresponding anchor change for a noncentral origin. Specify border handling and preserve signed or floating responses where negative values matter. | [OpenCV 4.13.0 filtering](https://docs.opencv.org/4.13.0/d4/d86/group__imgproc__filter.html) |
| Camera geometry | In OpenCV's pinhole convention, extrinsics map the world point into camera coordinates. Intrinsics expressed in pixels project after normalising by camera-frame depth. Keep the camera's centre and its world-to-camera translation distinct. | [OpenCV 4.13.0 calibration and 3D](https://docs.opencv.org/4.13.0/d9/d0c/group__calib3d.html) |
| Secure development | NIST lists SSDF 1.1 as final and 1.2 as a draft. OWASP lists ASVS 5.0.0 as its latest stable release. SSDF describes lifecycle practices and ASVS specifies application-control verification requirements. | [NIST SSDF publications](https://csrc.nist.gov/Projects/ssdf/publications), [OWASP ASVS](https://asvs.owasp.org/) |
| Identity and severity | RFC 9700 is OAuth security BCP 240. RFC 8725 documents JWT validation practices, including audience validation where an issuer serves multiple relying parties. FIRST's CVSS 4.0 is a severity specification. Application exposure, business impact and deployed controls also inform remediation priority. | [RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html), [RFC 8725](https://www.rfc-editor.org/rfc/rfc8725.html), [FIRST CVSS 4.0](https://www.first.org/cvss/v4.0/specification-document) |
| Cloud vocabulary | NIST SP 800-145 defines five essential characteristics, three service models and four deployment models. NIST SP 800-146 discusses common architecture and responsibility choices. Specific guarantees depend on the service, location, contract and deployed configuration. | [NIST SP 800-145](https://csrc.nist.gov/pubs/sp/800/145/final), [NIST SP 800-146](https://csrc.nist.gov/pubs/sp/800/146/final) |
| Infrastructure software | Kubernetes Horizontal Pod Autoscaling is a periodic control loop with configuration-dependent tolerance, metrics and scaling behavior. Podman's manual describes user-namespace-based rootless operation and host dependencies. An illustrative scaling equation or a rootless service fixture supports reasoning within its stated assumptions. | [Kubernetes HPA](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/), [Podman manual](https://docs.podman.io/en/latest/markdown/podman.1.html) |
| Analysis and accessibility | NIST's exploratory-data chapter pairs graphical checks with assumptions and case studies. Munzner's chapters 5, 10–13 cover encodings, colour, manipulation, faceting and data reduction. WCAG 2.2 is the standard used to scope automated accessibility rules. Interpretation, readout correctness, visual encodings and assistive-technology usability require additional review. | [NIST EDA handbook](https://www.itl.nist.gov/div898/handbook/eda/eda.htm), [Munzner contents and teaching materials](https://www.cs.ubc.ca/~tmm/vadbook/), [WCAG 2.2](https://www.w3.org/TR/WCAG22/) |

## Independent reference calculations

These checks use arithmetic or a short Python calculation outside the React and Node lab implementations.

| Area | Reference case | Independently calculated result |
| --- | --- | --- |
| Mechanics | Level 10 kg crate with 60 N horizontal pull, static coefficient 0.50, kinetic coefficient 0.375 and `g = 9.8 m/s²` | Breakaway threshold is 49 N. Sliding acceleration is `(60 − 36.75) / 10 = 2.325 m/s²`. |
| Fluids | 1 m/s inlet, half-diameter outlet, equal elevations, water at 1,000 kg/m³ and an ideal streamline | Continuity gives 4 m/s. The pressure difference is `0.5 × 1000 × (1² − 4²) = −7,500 Pa`. |
| Thermodynamics | Isothermal expansion from 1 L to 2 L at an initial 100 kPa | Boundary work by the gas is `100 ln(2) = 69.31 J`. |
| Heat and acoustics | 10 W, 2 K/W, one time constant from ambient. Free-field sound intensity at twice the distance. | Lumped temperature rise is `20(1 − e⁻¹) = 12.64 K`. The level change at double range is `10 log₁₀(¼) = −6.02 dB`. |
| Vision | Rectified pair at 800 px focal length, 0.12 m baseline and positive 24 px disparity. Two truths and a score-ordered sequence of true, false and true detections. | Depth is 4 m. Under the discrete true-positive mean convention, average precision is `(1 + 2/3) / 2 = 5/6`. |
| Storage and scaling | 400 MB/s path and 64 kB requests, in decimal units. Work arrival 140 jobs/s, two ready workers at 50 jobs/s each and four after a 30 s delay. | Path ceiling is 6,250 ops/s. The backlog is 1,200 jobs at startup completion and drains in 20 s. |
| Recovery and cost | 120 GB restore over 1.2 Gbit/s plus 45 min fixed work. Four 720-hour slots plus eight 60-hour slots at 0.40 cr per slot-hour, 240 cr services and 2,000 GB at 0.08 cr per GB. | The estimated restore is 58.33 min. Matched cloud scope costs 1,744 cr in the fixture. |
| Analysis | Within each stratum the shaded mean is 2 K cooler. Ridge is 10 K warmer and represents 80% of shaded and 20% of open samples. | Pooled shaded minus open is `−2 + (0.8 − 0.2) × 10 = +4 K`. The reversal alone establishes no causal effect. |
| Sampling | Compare samples of 7 Hz and 3 Hz cosines at 10 samples/s from identical zero phase. | Samples coincide because 7 Hz aliases to −3 Hz and cosine is even. A ten-sample binary floating-point check agrees to within `3 × 10⁻¹⁵`. |

Independent executable checks passed with Python 3.12.15, OpenCV 4.13.0, NumPy 2.5.5, pandas 3.1.2 and PyTorch 2.15.0. An asymmetric kernel against a unit impulse flipped sign when switched from correlation to convolution. OpenCV projected a known off-axis point to `(400.25, 199.875) px` with a single radial coefficient. NumPy found the 3 Hz alias. A backward as-of join with a one-second tolerance left a two-second-old prediction unmatched. A two-class PyTorch mask example had a finite loss and the expected batch, class and spatial axes.

OpenJDK 21.0.13.1 independently verified capacity arithmetic for the defensive parsing fixture. The bounds admit 1 and 32 readings at 4 and 128 bytes, and reject zero, 33 and the maximum integer before allocating an input buffer.

## Link verification

The course-plan crawl returned 200 for 103 of 125 unique external URLs. The command-line crawler received access denials for 20, timed out on one and found an obsolete ASVS release URL. The official OWASP downloads page now replaces that release link. Official browser-accessible OpenCV, MLCommons, Australian Signals Directorate and National Academies pages independently confirmed the corresponding content even where the command-line crawler could not reach them. A responding URL establishes availability. The source inventories and review notes identify which chapters and claims were actually inspected.
