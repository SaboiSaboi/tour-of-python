from checks import eq, grows_like
from tags import common_tags, has_target_pair


def test_common_tags_sorted_unique():
    eq(common_tags(["b", "a", "b", "c"], ["c", "b", "d", "b"]), ["b", "c"])


def test_common_tags_empty_and_disjoint():
    eq(common_tags([], ["a"]), [])
    eq(common_tags(["a", "b"], ["c", "d"]), [])


def test_has_target_pair_basic():
    eq(has_target_pair([2, 7, 11, 15], 9), True)
    eq(has_target_pair([3, 3], 6), True)
    eq(has_target_pair([3, 2, 4], 6), True)


def test_has_target_pair_no_self_reuse():
    eq(has_target_pair([3], 6), False)
    eq(has_target_pair([3, 1, 2], 6), False)
    eq(has_target_pair([], 0), False)


def test_common_tags_is_linear():
    def disjoint_lists(size):
        return [f"l{i}" for i in range(size)], [f"r{i}" for i in range(size)]

    grows_like("O(n)", lambda pair: common_tags(*pair), disjoint_lists, n=2000)


def test_has_target_pair_is_linear():
    # Worst case: no matching pair exists, so every element is visited.
    grows_like("O(n)", lambda nums: has_target_pair(nums, -1), lambda size: list(range(size)), n=1500)
