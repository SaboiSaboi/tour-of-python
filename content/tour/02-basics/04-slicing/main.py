word = "interview"

print(word[0:5])    # 'inter'
print(word[5:])     # 'view'
print(word[:5])
print(word[::2])
print(word[::-1])

print(repr(word[2:100]), repr(word[5:2]))

text = "level"
print(text, "is a palindrome:", text == text[::-1])
