from datetime import date, datetime, timedelta

start = date(2024, 2, 27)
print(start + timedelta(days=3))  # leap year handled
gap = date(2024, 12, 25) - start
print(gap, gap.days)
print(start.weekday(), start.isoformat())  # Monday is 0

stamp = datetime.strptime("2024-03-01 14:30", "%Y-%m-%d %H:%M")
print(stamp, stamp.strftime("%d/%m/%Y at %H:%M"))
print(datetime.fromisoformat("2024-03-01T14:30:00") + timedelta(hours=12))
