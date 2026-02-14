def apply_fatigue_guard(schedule):
    final_schedule = []

    for i in range(len(schedule)):
        final_schedule.append(schedule[i])

        if i > 0:
            prev = schedule[i - 1]
            current = schedule[i]

            if not prev["isBreak"] and not current["isBreak"]:
                if prev["load"] + current["load"] > 15:
                    final_schedule.insert(-1, {
                        "name": "Active Recovery (Walk/Hydrate)",
                        "duration": 10,
                        "load": 0,
                        "isBreak": True
                    })

    return final_schedule
