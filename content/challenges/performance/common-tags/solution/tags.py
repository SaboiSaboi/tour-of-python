def common_tags(left, right):
    """Return a sorted list of unique tags present in both lists."""
    return sorted(set(left) & set(right))


def has_target_pair(nums, target):
    """Return True if two distinct indices i < j satisfy nums[i] + nums[j] == target."""
    seen = set()
    for num in nums:
        if (target - num) in seen:
            return True
        seen.add(num)
    return False
