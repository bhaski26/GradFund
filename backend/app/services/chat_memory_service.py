from collections import defaultdict

MAX_HISTORY_MESSAGES = 20

_conversation_histories: dict[int, list[dict[str, str]]] = defaultdict(list)


def add_message(
    role: str,
    content: str,
    user_id: int = 0,
) -> None:
    history = _conversation_histories[user_id]
    history.append(
        {
            "role": role,
            "content": content,
        }
    )
    if len(history) > MAX_HISTORY_MESSAGES:
        _conversation_histories[user_id] = history[-MAX_HISTORY_MESSAGES:]


def get_history(user_id: int = 0) -> list[dict[str, str]]:
    return list(_conversation_histories.get(user_id, []))


def clear_history(user_id: int | None = None) -> None:
    if user_id is None:
        _conversation_histories.clear()
    else:
        _conversation_histories.pop(user_id, None)
