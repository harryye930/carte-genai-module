from grades import letter_grade


def test_fail():
    assert letter_grade(30.0) == "F"


def test_just_below_the_pass_mark():
    assert letter_grade(49.9) == "F"


def test_on_the_pass_mark():
    assert letter_grade(50.0) != "F"


def test_high_score():
    assert letter_grade(85.0) != "F"
