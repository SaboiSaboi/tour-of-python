word = "Python"

print(word[0], word[1], word[-1], word[-2])
print(len(word))
print("th" in word, "TH" in word)
print(type(word[0]).__name__)

try:
    word[0] = "J"
except TypeError as err:
    print("TypeError:", err)

new_word = "J" + word[1:]
print(word, new_word)
