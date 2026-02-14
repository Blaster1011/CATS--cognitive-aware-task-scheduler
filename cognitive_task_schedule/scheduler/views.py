from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt

from django.http import JsonResponse
import json
from .cognitive_engine import estimate_load
from .ultradian_scheduler import ultradian_split
from .fatigue_guard import apply_fatigue_guard

@csrf_exempt
def generate_schedule(request):
    if request.method == "POST":
        data = json.loads(request.body)
        tasks = data.get("tasks", [])

        base_schedule = []

        for task in tasks:
            load = estimate_load(task["name"])

            structured_task = {
                "name": task["name"],
                "duration": task["duration"],
                "load": load
            }

            split_sessions = ultradian_split(structured_task)
            base_schedule.extend(split_sessions)

        final_schedule = apply_fatigue_guard(base_schedule)

        total_load = sum(item["load"] for item in final_schedule if not item["isBreak"])

        return JsonResponse({
            "schedule": final_schedule,
            "total_load": total_load
        })

    return JsonResponse({"error": "POST request required"})


