# Combines our CSVs into data.js for the website
# Run it from the PDAP folder: python3 docs/make_data.py

import csv
import json
import os

csv_folder = "maps/CVS_files"

# "-65 dBm" -> -65.0, or None if not a number
def get_number(text):
    if text == "":
        return None
    first_part = text.strip().split(" ")[0]
    first_part = first_part.replace("%", "")
    try:
        return float(first_part)
    except ValueError:
        return None


all_rows = []
for file_name in os.listdir(csv_folder):
    if file_name.endswith(".csv"):
        
        # utf-8-sig removes a weird character at the start of some files
        f = open(csv_folder + "/" + file_name, encoding="utf-8-sig")
        reader = csv.DictReader(f)
        
        for row in reader:
            all_rows.append(row)
        f.close()

points = []
for row in all_rows:
    
    # skip rows with no floor
    if row["Floor"] == "":
        continue
    
    # skip rows not on campus Wi-Fi
    if row["Network connected to"] != "eduroam" and row["Network connected to"] != "CU-Wireless":
        continue

    people = get_number(row["Number of people present"])
    seats = get_number(row["Number of seats"])

    # occupancy was typed two ways (91 and 0.91), so we work it out
    occupancy = None
    if people != None and seats != None:
        occupancy = round(people / seats, 2)

    # codes use ":" or ";", so split on both
    furniture = []
    for code in row["Furniture being moved"].replace(":", ";").split(";"):
        if code.strip() != "":
            furniture.append(code.strip())

    point = {
        "floor": int(row["Floor"]),
        "area": row["Room / specific area"].strip().lower(),
        "grid": row["Pin on floor plan / grid reference"].strip().lower(),
        "date": row["Date"],
        "day": row["Day of week"],
        "time": row["Start time"][0:5],
        "rssi": get_number(row["Signal strength (RSSI)"]),
        "download": get_number(row["Download speed"]),
        "ping": get_number(row["Latency/ping"]),
        "loss": get_number(row["Packet loss"]),
        "people": people,
        "laptops": get_number(row["Number using laptops"]),
        "occupancy": occupancy,
        "furniture": furniture,
        "weather": row["Weather"],
        "temp": get_number(row["Temperature"]),
    }
    points.append(point)

# save as a JS file the page can load
out = open("docs/data.js", "w")
out.write("// this file is made by make_data.py\n")
out.write("var points = " + json.dumps(points, indent=1) + ";\n")
out.close()

print("kept", len(points), "out of", len(all_rows), "rows")
