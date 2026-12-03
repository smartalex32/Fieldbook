package OpenSkyFreshness {
    private import ScalarValues::*;

    part def FreshnessClassifier {
        attribute ageSeconds : Real;
        attribute current : Boolean;
    }

    requirement def FreshnessBoundary {
        subject classifier : FreshnessClassifier;
        assume constraint { classifier.ageSeconds >= 0.0 }
        require constraint { classifier.current == (classifier.ageSeconds <= 120.0) }
    }

    requirement freshnessBoundary : FreshnessBoundary;
    part classifierDesign : FreshnessClassifier;
    satisfy freshnessBoundary by classifierDesign;

    verification def BoundaryTest {
        subject candidate : FreshnessClassifier;
        objective {
            verify freshnessBoundary;
        }
    }
}
