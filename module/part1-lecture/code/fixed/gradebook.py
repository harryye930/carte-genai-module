def quiz_average(scores):
    """Average quiz score, lowest dropped."""
    if len(scores) == 0:
        return 0.0
    if len(scores) == 1:
        return float(scores[0])
    kept = sorted(scores)[1:]
    return round(sum(kept) / len(kept), 1)
