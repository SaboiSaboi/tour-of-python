from collections.abc import Iterator


class Playlist:
    """Songs in order, usable like a built-in sequence.

    >>> p = Playlist(["intro", "verse", "outro"])
    >>> len(p), p[0], "verse" in p
    (3, 'intro', True)
    """

    def __init__(self, songs: list[str]) -> None:
        self._songs = list(songs)

    def __len__(self) -> int:
        return len(self._songs)

    def __getitem__(self, index: int | slice) -> str | list[str]:
        return self._songs[index]

    def __iter__(self) -> Iterator[str]:
        return iter(self._songs)

    def __contains__(self, song: object) -> bool:
        return song in self._songs


p = Playlist(["intro", "verse", "chorus", "outro"])
print(len(p), p[0], p[-1], p[1:3])
print("chorus" in p, list(p))
for i, song in enumerate(p, 1):
    print(i, song)
print(bool(Playlist([])))  # __len__ is 0, so it's falsy
