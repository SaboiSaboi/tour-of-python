def common_tags(left, right):
    """Return a sorted list of unique tags present in both lists."""
    result = []
    for tag in left:
        if tag in right and tag not in result:
            result.append(tag)
    return sorted(result)


def has_target_pair(nums, target):
    """Return True if two distinct indices i < j satisfy nums[i] + nums[j] == target."""
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return True
    return False
