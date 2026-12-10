"""Reproduce the Fieldbook capstone with Python and NetworkX.

Install with: python -m pip install networkx numpy scipy
Run with: python service-mesh.py
"""
import random
from statistics import mean

import networkx as nx
import numpy as np

SERVICES = ("Web", "API", "Auth", "Catalog", "DB", "Cache", "Jobs", "Queue",
            "Worker", "Logs", "Search", "Index")
DEPENDENCIES = [
    ("Web", "API"), ("API", "Auth"), ("API", "Catalog"), ("Auth", "DB"),
    ("Catalog", "DB"), ("Catalog", "Cache"), ("API", "Jobs"), ("Jobs", "Queue"),
    ("Queue", "Jobs"), ("Queue", "Worker"), ("Worker", "Logs"),
    ("Worker", "Search"), ("Search", "Index"), ("Index", "Search"),
]
COMMUNICATION = [
    ("Web", "API"), ("Web", "Auth"), ("API", "Auth"), ("API", "Catalog"),
    ("Auth", "Catalog"), ("Catalog", "DB"), ("Catalog", "Cache"), ("DB", "Cache"),
    ("Cache", "Jobs"), ("Jobs", "Queue"), ("Jobs", "Worker"), ("Queue", "Worker"),
    ("Worker", "Logs"), ("Worker", "Search"), ("Logs", "Search"), ("Search", "Index"),
    ("Logs", "Index"),
]


def ordered_groups(groups):
    """List named groups reproducibly, independent of traversal order."""
    return sorted(tuple(sorted(group)) for group in groups)


def remove_in_order(graph, order):
    """Track largest share against original graph size, through zero survivors."""
    remaining = graph.copy()
    size = len(graph)
    result = [max(map(len, nx.connected_components(remaining))) / size]
    for vertex in order:
        remaining.remove_node(vertex)
        result.append(max(map(len, nx.connected_components(remaining)), default=0) / size)
    return result


def triangle_count(graph):
    return sum(nx.triangles(graph).values()) // 3


def degree_preserving_counts(graph, draws, seed, max_attempts=100_000):
    """Shuffle labelled stubs uniformly and keep only simple pairings.

    Fixing the degrees makes the number of stub labellings of any accepted
    simple graph constant, giving a uniform conditional simple-graph null.
    This rejection method is intended for the small, sparse teaching graph.
    """
    rng = random.Random(seed)
    stubs = [vertex for vertex, degree in graph.degree() for _ in range(degree)]
    counts = []
    for attempt in range(1, max_attempts + 1):
        rng.shuffle(stubs)
        pairs = list(zip(stubs[::2], stubs[1::2]))
        if any(u == v for u, v in pairs):
            continue
        reference = nx.Graph()
        reference.add_nodes_from(graph)
        reference.add_edges_from(pairs)
        if reference.number_of_edges() != len(pairs):
            continue
        assert dict(reference.degree()) == dict(graph.degree())
        counts.append(triangle_count(reference))
        if len(counts) == draws:
            return counts, attempt
    raise RuntimeError("Too few simple draws within the stated attempt budget.")


def main():
    dependencies = nx.DiGraph()
    dependencies.add_nodes_from(SERVICES)
    dependencies.add_edges_from(DEPENDENCIES)
    communication = nx.Graph()
    communication.add_nodes_from(SERVICES)
    communication.add_edges_from(COMMUNICATION)

    weak = ordered_groups(nx.weakly_connected_components(dependencies))
    strong = ordered_groups(nx.strongly_connected_components(dependencies))
    condensation = nx.condensation(dependencies)
    links = sorted(tuple(sorted(edge)) for edge in nx.bridges(communication))
    cuts = sorted(nx.articulation_points(communication))
    assert ("Jobs", "Queue") in strong
    assert nx.is_directed_acyclic_graph(condensation)
    assert ("Cache", "Jobs") in links
    assert nx.number_connected_components(communication) == 1

    print("NetworkX version:", nx.__version__)
    print("Weak dependency components:", weak)
    print("Strong dependency components:", strong)
    print("Condensation vertices and arcs:", len(condensation), condensation.number_of_edges())
    print("Communication components:", ordered_groups(nx.connected_components(communication)))
    print("Communication bridges:", links, "| cut vertices:", cuts)

    Laplacian = nx.laplacian_matrix(communication, nodelist=SERVICES).toarray()
    eigenvalues, vectors = np.linalg.eigh(Laplacian)
    vector = vectors[:, 1]
    vector *= 1 if vector[0] <= 0 else -1
    sides = {node: int(component >= -1e-10) for node, component in zip(SERVICES, vector)}
    crossing = [(u, v) for u, v in communication.edges() if sides[u] != sides[v]]
    print("Second Laplacian eigenvalue:", round(eigenvalues[1], 7))
    print("Fiedler groups:", ordered_groups([{k for k, v in sides.items() if v == side} for side in (0, 1)]))
    print("Crossing edges:", crossing)

    centralities = {
        "Degree": dict(communication.degree()),
        "Betweenness (raw)": nx.betweenness_centrality(communication, normalized=False),
    }
    for name, scores in centralities.items():
        print(name, sorted(scores.items(), key=lambda pair: (-pair[1], pair[0])))

    ranked = sorted(communication, key=lambda vertex: (-communication.degree(vertex), vertex))
    ranked_curve = remove_in_order(communication, ranked)
    random_curves = []
    for seed in range(101, 109):
        order = list(SERVICES)
        random.Random(seed).shuffle(order)
        random_curves.append(remove_in_order(communication, order))
    print("Removed | ranked share | random mean, seeds 101–108")
    for count, reference in enumerate(zip(*random_curves)):
        print(f"{count:7d} | {ranked_curve[count]:12.3f} | {mean(reference):.3f}")

    observed = triangle_count(communication)
    counts, attempts = degree_preserving_counts(communication, draws=199, seed=109)
    exceedances = sum(count >= observed for count in counts)
    print(f"Triangles: observed {observed}, null mean {mean(counts):.3f}, "
          f"range {min(counts)}–{max(counts)}, {len(counts)} simple draws in {attempts} attempts.")
    print(f"Null seed 109, corrected upper-tail estimate: {(exceedances + 1) / (len(counts) + 1):.3f}")


if __name__ == "__main__":
    main()
