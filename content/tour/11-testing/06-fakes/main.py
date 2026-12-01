from typing import Callable


def greeting(hour: int) -> str:
    """A greeting for the hour of the day (0 to 23).

    >>> greeting(9)
    'Good morning'
    """
    return "Good morning" if hour < 12 else "Good afternoon"


def display_name(user_id: int, fetch: Callable[[int], dict]) -> str:
    """The user's name in title case, using fetch to load the user.

    >>> display_name(1, lambda uid: {"name": "ada lovelace"})
    'Ada Lovelace'
    """
    return fetch(user_id)["name"].title()


FAKE_USERS = {1: {"name": "ada lovelace"}, 2: {"name": "alan turing"}}


def fake_fetch(user_id: int) -> dict:
    """Stands in for a real HTTP call.

    >>> fake_fetch(2)
    {'name': 'alan turing'}
    """
    return FAKE_USERS[user_id]


print(greeting(9), "/", greeting(15))
print(display_name(1, fake_fetch))
print(display_name(2, fake_fetch))
