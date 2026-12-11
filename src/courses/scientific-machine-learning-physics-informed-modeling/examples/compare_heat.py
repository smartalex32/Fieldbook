"""Compare four predictions within one synthetic fixed-end cooling trajectory."""
import platform
import statistics
import time

import numpy as np
import torch

ALPHA = 0.1       # m²/s
SEED = 42
TRAINING_PASSES = 400
torch.set_num_threads(1)
torch.set_default_dtype(torch.float64)


def exact(position, elapsed):
    """Temperature excess in K, for a strip of length 1 m."""
    return np.sin(np.pi * position) * np.exp(-ALPHA * np.pi**2 * elapsed)


def finite_difference(elapsed, intervals):
    """Return the full profile on the fixed grid at exactly elapsed seconds."""
    dx = 1.0 / intervals
    steps = int(np.ceil(4 * ALPHA * elapsed / dx**2 - 1e-12))
    diffusion = ALPHA * elapsed / steps / dx**2 if steps else 0
    values = np.sin(np.pi * np.linspace(0, 1, intervals + 1))
    values[[0, -1]] = 0
    for _ in range(steps):
        values[1:-1] += diffusion * (values[:-2] - 2 * values[1:-1] + values[2:])
    return values


def pairs(position, elapsed):
    rows = np.array([(x, t) for t in elapsed for x in position])
    return torch.tensor(rows)


def coordinates(points):
    return {tuple(row) for row in points.tolist()}


def residual(model, points):
    """Calculate u_t - alpha * u_xx at supplied space-time coordinates."""
    coords = points.detach().clone().requires_grad_(True)
    total = model(coords).sum()
    slopes = torch.autograd.grad(total, coords, create_graph=True)[0]
    curvature = torch.autograd.grad(slopes[:, 0].sum(), coords, create_graph=True)[0][:, 0]
    return slopes[:, 1] - ALPHA * curvature


def train(observed, targets, collocation, initial, ends, physics_weight):
    # Repeat the initial seed so the two fits begin with the same weights.
    torch.manual_seed(SEED)
    model = torch.nn.Sequential(
        torch.nn.Linear(2, 16), torch.nn.Tanh(),
        torch.nn.Linear(16, 16), torch.nn.Tanh(),
        torch.nn.Linear(16, 1),
    )
    optimiser = torch.optim.Adam(model.parameters(), lr=0.01)
    for _ in range(TRAINING_PASSES):
        optimiser.zero_grad()
        loss = (model(observed).flatten() - targets).square().mean()
        if physics_weight:
            # Temperature and residual are scaled by 1 K and 1 K/s respectively.
            initial_loss = (model(initial).flatten() - torch.sin(torch.pi * initial[:, 0])).square().mean()
            endpoint_loss = model(ends).square().mean()
            equation_loss = residual(model, collocation).square().mean()
            loss = loss + initial_loss + endpoint_loss + physics_weight * equation_loss
        loss.backward()
        optimiser.step()
    return model.eval()


def prediction(model, coords):
    with torch.inference_mode():
        return model(coords).flatten().numpy()


def timing(call, repeats=7, batch=40):
    call()  # Warm this exact output path first.
    samples = []
    for _ in range(repeats):
        start = time.perf_counter()
        for _ in range(batch):
            call()
        samples.append(1e6 * (time.perf_counter() - start) / batch)
    return f"{statistics.median(samples):.2f} [{min(samples):.2f}, {max(samples):.2f}]"


def main():
    print(f"Python {platform.python_version()}, NumPy {np.__version__}, PyTorch {torch.__version__}")
    print(platform.machine(), "CPU, one PyTorch thread")
    elapsed = 0.5
    position = np.linspace(0, 1, 21)
    query = pairs(position, [elapsed])
    reference = exact(position, elapsed)

    rng = np.random.default_rng(SEED)
    started = time.perf_counter()
    observed = pairs(np.linspace(0.1, 0.9, 5), [0.10, 0.30, 0.65, 0.85])
    target = exact(observed[:, 0].numpy(), observed[:, 1].numpy())
    target = torch.tensor(target + rng.normal(0, 0.01, len(target)))
    print(f"Generate 20 synthetic labels: {time.perf_counter() - started:.4f} s")
    collocation = torch.tensor(rng.uniform([0.05, 0.05], [0.95, 0.95], (48, 2)))
    initial = pairs(position, [0.0])
    ends = pairs([0, 1], np.linspace(0, 1, 11))
    observed_rows = coordinates(observed)
    physics_rows = observed_rows | coordinates(collocation) | coordinates(initial) | coordinates(ends)
    query_rows = coordinates(query)
    fresh = pairs(np.linspace(0.2, 0.8, 4), [0.25, 0.50, 0.75])
    extrapolation_time = 1.30
    extrapolation_query = pairs(position, [extrapolation_time])
    assert coordinates(fresh).isdisjoint(physics_rows)
    assert coordinates(extrapolation_query).isdisjoint(physics_rows)
    print("Both fits use one trajectory: diffusivity 0.10 m²/s, amplitude 1 K, first sine mode.")
    print(f"0.50 s slice: {len(query_rows & observed_rows)}/21 supervised training coordinates, "
          f"{len(query_rows & physics_rows)}/21 physics-informed training coordinates (both endpoints).")
    methods = [
        ("analytic", lambda: exact(position, elapsed), None),
        ("finite difference", lambda: finite_difference(elapsed, 20), None),
    ]
    for name, weight in [("supervised network", 0.0), ("physics-informed network", 1.0)]:
        started = time.perf_counter()
        model = train(observed, target, collocation, initial, ends, weight)
        print(f"{name} fit: {time.perf_counter() - started:.3f} s")
        methods.append((name, lambda model=model: prediction(model, query), model))

    print("Reference errors at 0.50 s (K); prediction time in μs: median [min, max]")
    for name, evaluate, model in methods:
        values = evaluate()
        field_rms = np.sqrt(np.mean((values - reference) ** 2))
        boundary = max(abs(values[0]), abs(values[-1]))
        print(f"{name:26} field root mean square error={field_rms:.6f}, endpoint max={boundary:.6f}, {timing(evaluate)}")
        if model is not None:
            residual_rms = residual(model, fresh).detach().square().mean().sqrt().item()
            extrapolation_error = prediction(model, extrapolation_query) - exact(position, extrapolation_time)
            extrapolation_rms = np.sqrt(np.mean(extrapolation_error**2))
            print(f"{'':26} root mean square residual at 12 fresh interior coordinates={residual_rms:.6f} K/s")
            print(f"{'':26} 1.30 s time extrapolation field root mean square error={extrapolation_rms:.6f} K")


if __name__ == "__main__":
    main()
