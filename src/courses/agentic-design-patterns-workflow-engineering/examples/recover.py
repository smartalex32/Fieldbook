"""Single-process fixture for retry after a lost acknowledgement."""


def store_fixture(destination, key, revision):
    if key in destination and destination[key] != revision:
        raise ValueError("Operation key already used with different parameters")
    destination.setdefault(key, revision)
    return destination[key]


def run():
    destination = {}
    key, revision = "run-7:fixture", "rain-v4"
    store_fixture(destination, key, revision)
    # Simulate a lost acknowledgement. The caller repeats the same request.
    recovered = store_fixture(destination, key, revision)
    assert recovered == "rain-v4" and len(destination) == 1
    try:
        store_fixture(destination, key, "rain-v5")
    except ValueError:
        print("Recovered one write and rejected a conflicting retry.")
    else:
        raise AssertionError("Conflicting parameters should be rejected")


if __name__ == "__main__":
    run()
