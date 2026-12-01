import string
import textwrap

print(string.ascii_lowercase, string.digits, string.punctuation)

no_punct = str.maketrans("", "", string.punctuation)
print("Hello, world! (again)".translate(no_punct))

leet = str.maketrans("aeo", "430")
print("hello there".translate(leet))

para = "Python comes with a large standard library. Knowing it saves time in interviews."
print(textwrap.fill(para, width=30))
print(textwrap.shorten(para, width=40, placeholder="..."))
