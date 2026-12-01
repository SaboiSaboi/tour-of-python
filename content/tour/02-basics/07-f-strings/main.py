name = "Ada"
price = 1234.5
rate = 0.25
raw = " ada "

print(f"{name} owes {price * 2}")
print(f"{price=}, {len(name)=}")
print(f"{price:.2f} {price:,.2f} {rate:.1%}")
print(f"[{name:>8}] [{name:<8}] [{name:^8}]")
print(f"{raw} vs {raw!r}")
