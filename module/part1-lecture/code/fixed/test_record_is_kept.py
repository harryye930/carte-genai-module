"""The tests the agent did not write: the student's record must not change."""

from gradebook import quiz_average


def test_record_still_has_every_quiz():
    maya = [6, 9, 3]
    quiz_average(maya)
    assert maya == [6, 9, 3]


def test_asking_twice_gives_the_same_average():
    maya = [6, 9, 3]
    assert quiz_average(maya) == 7.5
    assert quiz_average(maya) == 7.5
