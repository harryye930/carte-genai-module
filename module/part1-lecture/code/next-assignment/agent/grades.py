def letter_grade(percent):
    """Letter grade for a final percentage."""
    if percent < 50:
        return "F"
    if percent >= 50:
        return "D"
    if percent >= 60:
        return "C"
    if percent >= 70:
        return "B"
    if percent >= 80:
        return "A"
