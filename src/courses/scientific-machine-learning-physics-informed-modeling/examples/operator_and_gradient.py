"""Run the reduced heat operator, a JAX gradient and a rate-fit example."""
import os

# The example uses a CPU; no accelerator compilation is needed.
os.environ.setdefault("JAX_PLATFORMS", "cpu")

import jax
import numpy as np

jax.config.update("jax_enable_x64", True)


def two_steps(alpha):
    amplitude = 1.0
    for _ in range(2):
        amplitude = (1 - 2 * alpha) * amplitude
    return amplitude


def exact_gains(modes):
    return np.exp(-0.1 * 0.25 * (np.pi * modes) ** 2)


def operator_demo():
    position = np.linspace(0, 1, 21)
    mode_numbers = np.arange(1, 4)
    basis = np.sin(np.pi * position[:, None] * mode_numbers)
    norm = np.sum(basis**2, axis=0)
    rng = np.random.default_rng(42)
    initial = rng.uniform(-1, 1, (8, 2))
    input_profiles = initial @ basis[:, :2].T
    target_profiles = (initial * exact_gains(mode_numbers[:2])) @ basis[:, :2].T
    # A separate ordinary POD fit on the uncentred output snapshots.
    _, singular, _ = np.linalg.svd(target_profiles.T, full_matrices=False)
    print(f"rank-one fraction of squared snapshot magnitude: {singular[0]**2 / sum(singular**2):.6f}")

    a_in = input_profiles @ basis[:, :2] / norm[:2]
    a_out = target_profiles @ basis[:, :2] / norm[:2]
    fitted_gain = (a_in * a_out).sum(axis=0) / (a_in**2).sum(axis=0)
    print("fitted heat operator gains:", fitted_gain)
    print("Whole-run split at fixed diffusivity and horizon: 8 training starts, 2 test starts.")
    tests = [
        ("new two-mode start", np.array([0.7, 0.1, 0.0])),
        ("new start with an omitted mode", np.array([0.7, 0.1, 0.8])),
    ]
    for name, mixing in tests:
        measurements = basis @ mixing
        assert not np.any(np.all(np.isclose(input_profiles, measurements, rtol=0, atol=1e-12), axis=1))
        encoded = measurements @ basis[:, :2] / norm[:2]
        forecast = basis[:, :2] @ (encoded * fitted_gain)
        reference = basis @ (mixing * exact_gains(mode_numbers))
        error = np.sqrt(np.mean((forecast - reference)**2))
        print(f"{name}, coefficients {mixing} K, field root mean square error {error:.6f} K")


def oscillator_demo():
    # Displacement (m) and acceleration (m/s²) from a synthetic linear mount.
    x = np.array([-0.2, 0.1, 0.3])
    acceleration = np.array([0.8, -0.4, -1.2])
    # Train a single linear rate unit a = w*x. A full neural ODE can replace
    # this unit with a nonlinear network, while retaining the time integrator.
    weight = (x @ acceleration) / (x @ x)
    state = np.array([0.5, 0.0])  # m, m/s
    dt = 0.01
    for _ in range(100):
        displacement, velocity = state
        state += dt * np.array([velocity, weight * displacement])
    print(f"fitted acceleration weight {weight:.1f} s⁻²")
    print(f"Euler x(1 s) {state[0]:.6f} m, exact {0.5 * np.cos(2):.6f} m")


if __name__ == "__main__":
    print(f"NumPy {np.__version__}, JAX {jax.__version__}, {jax.default_backend()}")
    print(f"Two-step derivative: {jax.grad(two_steps)(0.10):.6f} K per (m²/s)")
    print(f"Centred difference: {(two_steps(0.11) - two_steps(0.09)) / 0.02:.6f} K per (m²/s)")
    operator_demo()
    oscillator_demo()
