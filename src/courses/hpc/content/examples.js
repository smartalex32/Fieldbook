export const profile = `
from time import perf_counter
import numpy as np

def step_reference(u):
    nxt = u.copy()
    for i in range(1, len(u) - 1):
        nxt[i] = u[i] + 0.125 * (u[i-1] - 2*u[i] + u[i+1])
    return nxt

def step_array(u):
    nxt = u.copy()
    nxt[1:-1] = u[1:-1] + 0.125 * (u[:-2] - 2*u[1:-1] + u[2:])
    return nxt

u = np.linspace(0, 1, 100_001)**2
reference = step_reference(u)
np.testing.assert_allclose(step_array(u), reference, rtol=1e-14, atol=1e-14)
np.testing.assert_array_equal(reference[[0, -1]], u[[0, -1]])
for step in [step_reference, step_array]:
    times = []
    for _ in range(5):
        start = perf_counter()
        step(u)
        times.append(perf_counter() - start)
    print(step.__name__, "median seconds", np.median(times))
`;

export const precision = `
import math
import numpy as np

def kahan(values):
    total = 0.0
    correction = 0.0
    for value in values:
        adjusted = value - correction
        updated = total + adjusted
        correction = (updated - total) - adjusted
        total = updated
    return total

values = [1e8, 1.0, -1e8]
for dtype in (np.float32, np.float64):
    a, b, c = map(dtype, values)
    print(dtype.__name__, (a + b) + c, (a + c) + b)
stream = [1e16] + [1.0] * 10 + [-1e16]
plain = 0.0
for value in stream:
    plain += value
assert plain == 0.0
assert kahan(stream) == math.fsum(stream) == 10.0
`;

export const strides = `
import numpy as np

a = np.arange(12, dtype=np.float64).reshape(3, 4)
f = np.asfortranarray(a)
assert a.strides == (32, 8) and f.strides == (8, 24)
assert a[:, ::2].strides == (32, 16)
assert np.shares_memory(a, a.T)
assert not np.shares_memory(a, a[:, [0, 2]])
print(a.strides, f.strides)
`;

export const transpose = `
#include <algorithm>
#include <cassert>
#include <chrono>
#include <iostream>
#include <vector>

int main() {
    constexpr int rows = 1027, cols = 1023;
    std::vector<double> a(rows * cols), out(cols * rows);
    for (int i = 0; i < rows * cols; ++i) a[i] = i;
    for (const int tile : {rows, 32}) {
        std::vector<double> elapsed;
        for (int trial = 0; trial < 8; ++trial) {
            // Reset outside timing so an unwritten element fails either variant.
            std::fill(out.begin(), out.end(), -1.0);
            const auto t0 = std::chrono::steady_clock::now();
            for (int ii = 0; ii < rows; ii += tile)
                for (int jj = 0; jj < cols; jj += tile)
                    for (int i = ii; i < std::min(rows, ii + tile); ++i)
                        for (int j = jj; j < std::min(cols, jj + tile); ++j)
                            out[j * rows + i] = a[i * cols + j];
            const auto t1 = std::chrono::steady_clock::now();
            if (trial > 0) elapsed.push_back(std::chrono::duration<double>(t1 - t0).count());
            for (int j = 0; j < cols; ++j)
                for (int i = 0; i < rows; ++i)
                    assert(out[j * rows + i] == i * cols + j);
        }
        std::sort(elapsed.begin(), elapsed.end());
        std::cout << tile << " median seconds " << elapsed[elapsed.size() / 2] << '\\n';
    }
}
`;

export const blas = `
import numpy as np

a = np.array([[4., 1.], [1., 3.]])
known = np.array([[2., 1.], [1., -1.]])
b = np.array([[9., 3.], [5., -2.]])
np.testing.assert_array_equal(a @ known, b)
x = np.linalg.solve(a, b)
np.testing.assert_allclose(x, known, rtol=1e-14, atol=1e-14)
print("two right-hand sides", x)
np.show_config()
`;

export const openmp = `
#include <cassert>
#include <iostream>
#include <memory>
#include <omp.h>

int main() {
    constexpr int n = 1 << 20;
    std::unique_ptr<double[]> a(new double[n]); // no value-initialisation
    double sum = 0.0;
    #pragma omp parallel default(none) shared(a, sum) firstprivate(n)
    {
        #pragma omp for schedule(static)
        for (int i = 0; i < n; ++i) a[i] = i % 8;
        #pragma omp for schedule(static) reduction(+:sum)
        for (int i = 0; i < n; ++i) sum += a[i] * a[i];
    }
    assert(sum == 18350080.0);
    std::cout << "OpenMP macro " << _OPENMP << ", sum " << sum << '\\n';
}
`;

export const mpi = `
#include <cmath>
#include <iostream>
#include <mpi.h>
#include <vector>

int main(int argc, char** argv) {
    int provided = 0;
    MPI_Init_thread(&argc, &argv, MPI_THREAD_FUNNELED, &provided);
    if (provided < MPI_THREAD_FUNNELED) MPI_Abort(MPI_COMM_WORLD, 1);
    int rank, ranks;
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    MPI_Comm_size(MPI_COMM_WORLD, &ranks);

    constexpr int n = 8; // owned cells per rank
    const int total = n * ranks;
    const int left = (rank + ranks - 1) % ranks;
    const int right = (rank + 1) % ranks;
    std::vector<double> u(n+2), next(n+2);
    for (int i = 1; i <= n; ++i) u[i] = n * rank + i - 1;

    MPI_Request requests[4];
    MPI_Irecv(&u[0], 1, MPI_DOUBLE, left, 1, MPI_COMM_WORLD, &requests[0]);
    MPI_Irecv(&u[n+1], 1, MPI_DOUBLE, right, 0, MPI_COMM_WORLD, &requests[1]);
    MPI_Isend(&u[1], 1, MPI_DOUBLE, left, 0, MPI_COMM_WORLD, &requests[2]);
    MPI_Isend(&u[n], 1, MPI_DOUBLE, right, 1, MPI_COMM_WORLD, &requests[3]);
    const auto update = [&](int i) {
        next[i] = (u[i-1] + 2*u[i] + u[i+1]) * 0.25;
    };
    #pragma omp parallel for schedule(static)
    for (int i = 2; i < n; ++i) update(i);
    MPI_Waitall(4, requests, MPI_STATUSES_IGNORE);
    update(1);
    update(n);

    double local_error = 0.0, error = 0.0;
    for (int i = 1; i <= n; ++i) {
        const int j = n * rank + i - 1;
        const double expected = j + (j == 0 ? total / 4.0 : 0.0)
                                  - (j == total-1 ? total / 4.0 : 0.0);
        local_error += std::abs(next[i] - expected);
    }
    MPI_Allreduce(&local_error, &error, 1, MPI_DOUBLE, MPI_SUM, MPI_COMM_WORLD);
    if (rank == 0) std::cout << ranks << " ranks, L1 error " << error << '\\n';
    MPI_Finalize();
    return error == 0.0 ? 0 : 1;
}
`;

export const target = `
#include <cassert>
#include <iostream>
#include <omp.h>

int main() {
    constexpr int n = 1024;
    float input[n], t[n], output[n];
    for (int i = 0; i < n; ++i) input[i] = i;

    #pragma omp target data map(to: input[0:n]) map(alloc: t[0:n]) map(from: output[0:n])
    {
        #pragma omp target teams distribute parallel for
        for (int i = 0; i < n; ++i) t[i] = 2.0f * input[i] + 1.0f;

        #pragma omp target teams distribute parallel for
        for (int i = 0; i < n; ++i) output[i] = t[i] + 3.0f;
    }
    for (int i = 0; i < n; ++i) assert(output[i] == 2.0f * i + 4.0f);
    std::cout << "checked " << n << " values, devices " << omp_get_num_devices() << '\\n';
}
`;

export const archive = `
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np
import zarr

with TemporaryDirectory() as path:
    store = str(Path(path) / "basin.zarr")
    a = zarr.open_array(store, mode="w", shape=(2, 64, 96),
                        chunks=(1, 32, 32), dtype="float32", zarr_format=3)
    a.attrs.update({"axes": ["time", "y", "x"], "units": "K",
                    "time_seconds": [0, 60], "cell_spacing_metres": 25})
    for step in range(2):
        row = 280 + step + np.arange(96, dtype=np.float32) / 32
        a[step, :, :] = np.broadcast_to(row, (64, 96))
    reopened = zarr.open_array(store, mode="r")
    assert reopened.attrs["axes"] == ["time", "y", "x"]
    np.testing.assert_array_equal(reopened[:, 0, 64], [282., 283.])
`;

export const slurm = `
#!/bin/bash
#SBATCH --job-name=basin-smoke
#SBATCH --nodes=2
#SBATCH --ntasks-per-node=2
#SBATCH --cpus-per-task=4
#SBATCH --time=00:05:00
set -eu
export OMP_NUM_THREADS="$SLURM_CPUS_PER_TASK"
export OMP_DYNAMIC=FALSE
export OMP_PLACES=cores
export OMP_PROC_BIND=close
srun --cpus-per-task="$SLURM_CPUS_PER_TASK" --cpu-bind=cores ./halo
`.trimStart();

export const convergence = `
import numpy as np

def error(n):
    h = 1.0 / n
    steps = n*n // 8
    dt = 0.25 / steps
    x = (np.arange(n) + 0.5) * h
    x, y = np.meshgrid(x, x)
    vx, vy, diffusion = 0.2, -0.1, 0.01
    def exact(t):
        decay = np.exp(-diffusion * 20 * np.pi**2 * t)
        return 280 + decay * np.sin(2*np.pi*(x-vx*t)) * np.cos(4*np.pi*(y-vy*t))
    def rhs(u):
        east, west = np.roll(u, -1, axis=1), np.roll(u, 1, axis=1)
        north, south = np.roll(u, -1, axis=0), np.roll(u, 1, axis=0)
        return (-vx*(east-west) - vy*(north-south))/(2*h) + (
            diffusion * (east+west+north+south-4*u)/h**2)
    u = exact(0)
    for _ in range(steps):
        k1 = rhs(u)
        u += dt * rhs(u + 0.5*dt*k1)
    return np.sqrt(np.mean((u - exact(0.25))**2))

errors = [error(n) for n in (16, 32, 64)]
orders = np.log2(np.array(errors[:-1]) / errors[1:])
assert np.all((orders > 1.9) & (orders < 2.1))
print("RMS errors in K", errors, "orders", orders)
`;

export function code(language, text) {
  return '\n\n```' + language + '\n' + text.trim() + '\n```';
}
