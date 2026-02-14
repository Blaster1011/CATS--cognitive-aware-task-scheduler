def ultradian_split(task):
    schedule = []
    remaining = task["duration"]

    while remaining > 90:
        schedule.append({
            "name": task["name"],
            "duration": 90,
            "load": task["load"],
            "isBreak": False
        })

        schedule.append({
            "name": "Recovery Break",
            "duration": 20,
            "load": 0,
            "isBreak": True
        })

        remaining -= 90

    if remaining > 0:
        schedule.append({
            "name": task["name"],
            "duration": remaining,
            "load": task["load"],
            "isBreak": False
        })

    return schedule
