The benchmark uses **JDK 21**, **Orekit 13.1.10** (2026-11-17) and its dependency **Hipparchus 4.0.3**. It supplies its own TAI epoch, GCRF state and Earth GM. It requires no external Earth orientation data for this baseline. Files and command outputs can live in a scratch directory. The example and extensions use synthetic civil Earth-observation scenarios.

### Run the two-body check

Save as **OrbitCheck.java**. With Maven installed, use a POM declaring dependency **org.orekit:orekit:13.1.10**, then run **mvn dependency:copy-dependencies -DoutputDirectory=lib** in the same scratch directory. Alternatively, put the Orekit JAR and the seven Hipparchus JARs from the release POM (core, geometry, ode, fitting, optim, filtering, stat) in **lib/**. Run **java -cp 'lib/*' OrbitCheck.java** using JDK 21. The single-file Java launcher compiles and runs the source.

```java
import java.util.Locale;
import org.hipparchus.geometry.euclidean.threed.Vector3D;
import org.hipparchus.ode.nonstiff.DormandPrince853Integrator;
import org.orekit.frames.FramesFactory;
import org.orekit.orbits.CartesianOrbit;
import org.orekit.orbits.OrbitType;
import org.orekit.propagation.SpacecraftState;
import org.orekit.propagation.analytical.KeplerianPropagator;
import org.orekit.propagation.numerical.NumericalPropagator;
import org.orekit.time.AbsoluteDate;
import org.orekit.time.TimeScalesFactory;
import org.orekit.utils.PVCoordinates;

public class OrbitCheck {
    public static void main(String[] args) {
        double mu = 3.98600436e14;
        double radius = 7.0e6;
        double speed = Math.sqrt(mu / radius);
        double dt = (Math.PI / 2) * Math.sqrt(radius * radius * radius / mu);
        var t0 = new AbsoluteDate(2026, 1, 1, 0, 0, 0.0, TimeScalesFactory.getTAI());
        var pv0 = new PVCoordinates(new Vector3D(radius, 0, 0), new Vector3D(0, speed, 0));
        var orbit0 = new CartesianOrbit(pv0, FramesFactory.getGCRF(), t0, mu);

        var kepler = new KeplerianPropagator(orbit0);
        var absolute = new double[] {0.001, 0.001, 0.001, 1e-6, 1e-6, 1e-6, 1e-6};
        var relative = new double[] {1e-12, 1e-12, 1e-12, 1e-12, 1e-12, 1e-12, 1e-12};
        var integrator = new DormandPrince853Integrator(0.01, 60.0, absolute, relative);
        var numerical = new NumericalPropagator(integrator);
        numerical.setOrbitType(OrbitType.CARTESIAN);
        numerical.setInitialState(new SpacecraftState(orbit0));
        var date = t0.shiftedBy(dt);
        var expectedPosition = new Vector3D(0, radius, 0);
        var expectedVelocity = new Vector3D(-speed, 0, 0);
        var analytical = kepler.propagate(date).getPVCoordinates();
        var computed = numerical.propagate(date).getPVCoordinates();
        double referenceError = analytical.getPosition().distance(expectedPosition);
        double positionError = computed.getPosition().distance(analytical.getPosition());
        double velocityError = computed.getVelocity().distance(expectedVelocity);
        System.out.printf(Locale.ROOT, "elapsed %.3f s, Kepler check %.3g m, numerical separation %.3g m, velocity error %.3g m/s%n",
                          dt, referenceError, positionError, velocityError);
        if (referenceError > 1e-5 || positionError > 0.10 || velocityError > 1e-4) {
            throw new AssertionError("Circular quarter-period check failed");
        }
    }
}
```

Expect elapsed time near 1457.129 s and position near (0, 7000000, 0) m. The 0.10 m threshold applies to this synthetic two-body case. Change the maximum step to 30 s or 15 s and compare the errors. To inspect a full trajectory, sample identical elapsed times for both solutions. For numerical propagation use the propagator step handler or a generated bounded ephemeris instead of restarting from the initial state for every output.

### Extend to dated station access

1. Obtain and freeze an [Orekit data snapshot](https://gitlab.orekit.org/orekit/orekit-data). Record its commit or hash and the leap-second and Earth orientation files used. Unpack the data and register the root directory before calling UTC or constructing terrestrial frames. In Java use **DataContext.getDefault().getDataProvidersManager().addProvider(new DirectoryCrawler(dataDirectory))** with **org.orekit.data.DataContext**, **org.orekit.data.DirectoryCrawler**, and a **java.io.File** for the directory. Supply leap seconds (for example, tai-utc.dat) and an EOP series covering the whole requested interval. Check start and end dates of the loaded EOP history. Reject missing or extrapolated data in a precision workflow.
2. Convert civil input with **TimeScalesFactory.getUTC()**. Construct the terrestrial frame with **FramesFactory.getITRF(ITRFVersion.ITRF_2020, IERSConventions.IERS_2010, false)** and record the EOP series. The false argument requests the full EOP model, including tidal corrections. Transform timed states using the frame’s **getTransformTo(destination, date)** and the returned transform’s **transformPVCoordinates**. For ground work, construct **OneAxisEllipsoid** with equatorial radius and flattening and the terrestrial frame, then **TopocentricFrame** with the chosen **GeodeticPoint** (latitude and longitude in radians, ellipsoidal height in metres).
3. Configure **ElevationDetector** with the site and **withConstantElevation(maskRadians)**, plus a handler that records crossings and continues. Choose a maximum check interval and root tolerance for the shortest expected pass. Pair rising and falling events, accounting for a pass already in view at either boundary. Compare with the spherical lab as a limiting exercise, then compare against a dated reference at shared epochs for accuracy.
4. For a higher-fidelity run, obtain gravity harmonics, an atmosphere with covered space-weather inputs and solar ephemerides as required. Add one force at a time with **NumericalPropagator.addForceModel**, for example via **HolmesFeatherstoneAttractionModel**, **DragForce** and **SolarRadiationPressure**. Document degree/order, data, coefficients, mass, area, attitude and eclipse assumptions. Check the point-mass-only limit and vary numerical tolerances independently from those physical inputs.

### Checks for the extensions

- For a dated access fixture, use 2026-01-01 00:00:00 UTC, a WGS 84 ellipsoid (equatorial radius 6378137 m, inverse flattening 298.257223563), and a site at geodetic (0°, 0°, 0 m). Initialise at 6978137 m on the terrestrial +x axis, with a circular **inertial** velocity direction 98° from terrestrial +y towards +z. Use the epoch's terrestrial-to-GCRF **getStaticTransformTo** to map the initial position and the inertial velocity direction expressed in terrestrial axes. That step re-expresses an already inertial velocity vector. An actual derivative of terrestrial position components would require the full PV transform and its rotation-rate term. Over 11,500 s, the first 10° mask window is already open at the start and sets near 252.104 s with a 25 s maximum check and a 1 µs event threshold.
- The dated access and fit checks used [Orekit data commit fb5f027](https://gitlab.orekit.org/orekit/orekit-data/-/tree/fb5f0279320aacd8015780a7fda6f7f765a5ed4f) with IAU 2000 EOP files. The snapshot fixes the inputs of this exercise. Repeat a live station prediction with data covering the new date.

### Use TLEs or fit an orbit

- **TLE path.** Load UTC data before parsing the epoch. Validate the two raw lines with **TLE.isFormatOK(line1, line2)** and reject a false result or a checksum exception. Construct **TLE**, use **TLEPropagator.selectExtrapolator(tle)** and read the result in the propagator’s TEME frame. Validate against the [Vallado verification vectors](https://celestrak.org/publications/AIAA/2006-6753/) with the same epoch offset, parameters, units and frame. Compare any dated station predictions after a timed transform into the chosen terrestrial frame.
- **Estimation path.** Build an initial guess with **NumericalPropagatorBuilder** and a chosen integration builder. Set the measurement epochs and uncertainties on Orekit **PV** observations for a first synthetic fit, using **ObservableSatellite(0)** for the one builder. Use **BatchLSEstimator** with a least-squares optimiser such as **LevenbergMarquardtOptimizer**, add observations and call **estimate()**. Begin with force parameters fixed and a perturbed initial state. Estimate only separately observable parameters after checking residuals and parameter correlations. For a concrete fit, generate truth with the dated access fixture’s initial inertial orbit and a **KeplerianPropagator**. Create four noise-free **PV** observations at 0, 300, 900 and 1200 s from that epoch in GCRF, with standard deviations of 10 m and 0.1 m/s and unit base weight. Perturb the initial position by (100, −50, 25) m and velocity by (0.1, −0.2, 0.3) m/s. Use **DormandPrince853IntegratorBuilder(0.01, 60, 0.001)**, Cartesian orbit type through the reference orbit, **PositionAngleType.TRUE** and 100 m position scale. Set iteration and evaluation limits and convergence threshold, then compare the fitted state at 2700 s with truth. A 1 mm check is appropriate for this noise-free, matched-model fixture. Inspect the physical covariance and repeat with perturbed observations before moving to real measurement data and models.
- **Record.** Save input states or elements, epochs, frames, raw observations, Orekit and dependency versions, data snapshot, force and solver configuration, fit covariance units, residuals, held-out errors and the prediction interval the evidence covers.

### Check a historical scientific satellite against a published SGP4 vector

Save the following as **TleCheck.java**. Run **java -cp 'lib/*' TleCheck.java /path/to/orekit-data** using the same pinned Java libraries and data snapshot as the dated access exercise. The archived Vanguard 1 test record and its TEME state at the element epoch come from the [Vallado verification set](https://celestrak.org/publications/AIAA/2006-6753/). It is a historical verification input. Both reference vectors below are in SI. The tolerances accommodate rounding in the published vector.

```java
import java.io.File;
import org.hipparchus.geometry.euclidean.threed.Vector3D;
import org.orekit.data.DataContext;
import org.orekit.data.DirectoryCrawler;
import org.orekit.propagation.analytical.tle.TLE;
import org.orekit.propagation.analytical.tle.TLEPropagator;

class TleCheck {
    public static void main(String[] args) {
        DataContext.getDefault().getDataProvidersManager()
            .addProvider(new DirectoryCrawler(new File(args[0])));
        String first = "1 00005U 58002B   00179.78495062  .00000023  00000-0  28098-4 0  4753";
        String second = "2 00005  34.2682 348.7242 1859667 331.7664  19.3264 10.82419157413667";
        if (!TLE.isFormatOK(first, second)) throw new IllegalArgumentException("Invalid TLE");
        var tle = new TLE(first, second);
        var propagator = TLEPropagator.selectExtrapolator(tle);
        var pv = propagator.getPVCoordinates(tle.getDate(), propagator.getFrame());
        var referencePosition = new Vector3D(7022465.29266, -1400082.96755, 39.95155);
        var referenceVelocity = new Vector3D(1893.841015, 6405.893759, 4534.807250);
        double dr = pv.getPosition().distance(referencePosition);
        double dv = pv.getVelocity().distance(referenceVelocity);
        System.out.printf("%s position error %.3g m, velocity error %.3g m/s%n",
                          propagator.getFrame().getName(), dr, dv);
        if (dr > 0.02 || dv > 2e-6) throw new AssertionError("TEME reference mismatch");
    }
}
```
