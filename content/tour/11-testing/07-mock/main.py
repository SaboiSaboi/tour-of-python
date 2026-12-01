from typing import Callable
from unittest.mock import Mock


def notify(user_id: int, send: Callable[[int, str], bool]) -> str:
    """Send a welcome message and report what happened.

    >>> notify(7, lambda uid, text: True)
    'sent'
    """
    try:
        return "sent" if send(user_id, "Welcome!") else "rejected"
    except ConnectionError:
        return "will retry"


send = Mock(return_value=True)
print(notify(7, send))
send.assert_called_once_with(7, "Welcome!")
print("calls:", send.call_args_list)

broken = Mock(side_effect=ConnectionError("network down"))
print(notify(7, broken))
print("call_count:", broken.call_count)
