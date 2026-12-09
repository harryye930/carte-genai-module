def quiz_average(scores):
    """Average quiz score, lowest dropped."""
    if len(scores) == 0:
        return 0.0
    if len(scores) == 1:
        return float(scores[0])
    scores.remove(min(scores))
    return round(sum(scores) / len(scores), 1)
