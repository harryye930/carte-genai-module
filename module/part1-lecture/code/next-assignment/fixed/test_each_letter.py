"""The tests the agent did not write: each one names the letter a percentage should get."""

from grades import letter_grade


def test_one_percentage_for_each_letter():
    assert letter_grade(85.0) == "A"
    assert letter_grade(72.0) == "B"
    assert letter_grade(65.0) == "C"
    assert letter_grade(55.0) == "D"
    assert letter_grade(30.0) == "F"


def test_exactly_on_each_cutoff():
    assert letter_grade(80.0) == "A"
    assert letter_grade(70.0) == "B"
    assert letter_grade(60.0) == "C"
    assert letter_grade(50.0) == "D"


def test_just_below_a_cutoff():
    assert letter_grade(79.9) == "B"
    assert letter_grade(49.9) == "F"
