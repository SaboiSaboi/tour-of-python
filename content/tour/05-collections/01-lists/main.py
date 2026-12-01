wells = ["A01", "A02", "B01"]
print(wells[0], wells[-1])
print(f"{len(wells)=}")

wells[1] = "A03"
wells.append("B02")
print(wells)
print("B01" in wells, "Z99" in wells)

try:
    wells[10]
except IndexError as e:
    print("IndexError:", e)
