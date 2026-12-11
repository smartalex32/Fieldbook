"""Learn a one-dimensional relation offset from two training examples."""

start = 1
observed = 3
comparison = -1
margin = 1


def scores(offset):
    prediction = start + offset
    positive = abs(prediction - observed)
    negative = abs(prediction - comparison)
    return positive, negative, max(0, margin + positive - negative)


offset = 0
print(f"Before: offset {offset}, distances and loss {scores(offset)}")
# Keep the entity coordinates fixed. Try one unit in either direction.
while scores(offset)[2] > 0:
    candidate = min((offset - 1, offset + 1), key=lambda trial: scores(trial)[2])
    if scores(candidate)[2] >= scores(offset)[2]:
        break
    offset = candidate
print(f"After: offset {offset}, distances and loss {scores(offset)}")
assert offset == 1 and scores(offset) == (1, 3, 0)
