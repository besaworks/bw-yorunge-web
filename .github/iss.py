"""Writes iss.json: NASA's predicted path of the space station, made small.

NASA's file (public domain) is 700 kB and closed to other websites, so the app
reads this copy. All numbers are whole: seconds since "start", then the place in
units of 100 m and the speed in m/s, along the axes of the J2000 equator.
"""

import json
import sys
import urllib.request
from datetime import datetime, timezone

SOURCE = (
    "https://nasa-public-data.s3.amazonaws.com"
    "/iss-coords/current/ISS_OEM/ISS.OEM_J2K_EPH.txt"
)
# Eight minutes apart: less than 2 km off in between.
MIN_STEP = 480


def main(target):
    with urllib.request.urlopen(SOURCE, timeout=60) as answer:
        text = answer.read().decode()
    if "= EME2000" not in text or "= UTC" not in text:
        sys.exit("The file is not on the J2000 equator in UTC any more")
    points = []
    start = None
    for line in text.splitlines():
        parts = line.split()
        if len(parts) != 7 or not parts[0][:4].isdigit():
            continue
        time = datetime.fromisoformat(parts[0]).replace(tzinfo=timezone.utc).timestamp()
        start = start or round(time)
        seconds = round(time - start)
        if points and seconds - points[-1][0] < MIN_STEP:
            continue
        place, speed = map(float, parts[1:4]), map(float, parts[4:7])
        points.append(
            [seconds, *(round(v * 10) for v in place), *(round(v * 1000) for v in speed)]
        )
    if len(points) < 100:
        sys.exit("Too few points")
    with open(target, "w") as file:
        json.dump({"start": start, "points": points}, file, separators=(",", ":"))


main(sys.argv[1])
