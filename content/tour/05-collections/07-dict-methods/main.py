stock = {"apple": 3, "pear": 0}
print(stock.get("kiwi", 0))
stock.setdefault("kiwi", 5)  # only sets it if missing
stock.update({"apple": 4, "fig": 1})
removed = stock.pop("pear")
print(stock, removed)
print(list(stock.keys()), list(stock.values()))

merged = stock | {"fig": 10}  # new dict, right side wins
print(merged)

try:
    for name in stock:
        if stock[name] > 3:
            del stock[name]
except RuntimeError as e:
    print("RuntimeError:", e)

for name in list(stock):  # loop over a copy of the keys
    if stock[name] > 3:
        del stock[name]
print(stock)
