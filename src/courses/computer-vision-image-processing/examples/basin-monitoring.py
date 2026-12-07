"""Synthetic equal-area basin exercise. Run with NumPy and OpenCV installed."""
import cv2 as cv
import numpy as np

SQUARE_METRES_PER_PIXEL = 0.25
ROI = np.s_[1:7, 1:7]
TRUE_MASK = np.zeros((8, 8), dtype=bool)
TRUE_MASK[3:5, 2:6] = True

def horizontal_translation(pixels):
    return np.float32([[1, 0, pixels], [0, 1, 0]])


def warp(image, transform):
    return cv.warpAffine(image, transform, (8, 8), flags=cv.INTER_NEAREST,
                         borderMode=cv.BORDER_CONSTANT, borderValue=0)


def scene(name, glare_strength):
    shadowed = name in {"shadow", "stale_reference"}
    background = np.full((8, 8), 25 if shadowed else 60, np.uint8)
    anchor = background.copy()
    anchor[TRUE_MASK] += 50
    valid = np.ones((8, 8), np.uint8)
    if name == "glare":
        anchor[5, 3:5] += glare_strength
    if name == "occlusion":
        valid[1:3] = 0
        anchor[1:3] = 0
    shift = 3 if name == "cropped" else 1
    lighting_matches = name != "stale_reference"
    reference = background if lighting_matches else np.full_like(background, 60)
    to_moving = horizontal_translation(shift)
    return warp(anchor, to_moving), reference, warp(valid, to_moving), shift, lighting_matches


def report(name, glare_strength=45):
    # Use integer glare strengths from 0 to 100 codes for the capstone sweep.
    moving, reference, moving_valid, shift, lighting_matches = scene(name, glare_strength)
    to_anchor = horizontal_translation(-shift)
    aligned = warp(moving, to_anchor)
    valid = warp(moving_valid, to_anchor)[ROI].astype(bool)
    truth = TRUE_MASK[ROI] & valid

    # Preview is retained separately and never read by the measurement rules.
    preview = cv.normalize(aligned, None, 0, 255, cv.NORM_MINMAX)
    baseline = (aligned[ROI] > 90) & valid
    difference = aligned[ROI].astype(np.float32) - reference[ROI]
    prediction = (difference > 30) & valid
    union = int(np.count_nonzero(prediction | truth))
    overlap = int(np.count_nonzero(prediction & truth))
    coverage = float(valid.mean())
    can_publish_area = coverage >= 0.8 and lighting_matches
    area = SQUARE_METRES_PER_PIXEL * int(prediction.sum()) if can_publish_area else None
    return {
        "coverage": coverage,
        "lighting_matches": lighting_matches,
        "baseline_pixels": int(baseline.sum()),
        "predicted_pixels": int(prediction.sum()),
        "false_positive": int((prediction & ~truth).sum()),
        "false_negative": int((truth & ~prediction).sum()),
        "intersection": overlap,
        "union": union,
        "iou": overlap / union if union else None,
        "area_m2": area,
        "preview_max": int(preview.max()),
    }


if __name__ == "__main__":
    expected = {
        "normal": (8, 8, 1.0, 2.0),
        "shadow": (0, 8, 1.0, 2.0),
        "stale_reference": (0, 0, 0.0, None),
        "glare": (10, 10, 0.8, 2.5),
        "occlusion": (8, 8, 1.0, None),
        "cropped": (6, 6, 1.0, None),
    }
    for name, oracle in expected.items():
        result = report(name)
        actual = tuple(result[key] for key in
                       ("baseline_pixels", "predicted_pixels", "iou", "area_m2"))
        assert actual == oracle, (name, actual, oracle)
        print(name, result)
    assert report("occlusion")["coverage"] == 24 / 36
    assert report("cropped")["coverage"] == 24 / 36
    assert report("stale_reference")["coverage"] == 1.0
    assert abs(report("glare")["area_m2"] - 2.0) > 0.25
    assert report("glare", glare_strength=30)["area_m2"] == 2.0
    assert report("glare", glare_strength=31)["area_m2"] == 2.5
