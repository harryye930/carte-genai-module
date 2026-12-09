from gradebook import quiz_average


def test_drops_the_lowest_quiz():
    assert quiz_average([6, 9, 3]) == 7.5


def test_drops_only_one_when_lowest_is_tied():
    assert quiz_average([5, 5, 10]) == 7.5


def test_single_quiz_is_its_own_average():
    assert quiz_average([8]) == 8.0


def test_no_quizzes_is_zero():
    assert quiz_average([]) == 0.0
