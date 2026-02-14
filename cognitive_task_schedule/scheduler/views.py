from django.http import JsonResponse
import json
from django.views.decorators.csrf import csrf_exempt

from .cognitive_engine import estimate_load, estimate_duration
from .ultradian_scheduler import ultradian_split
from .fatigue_guard import apply_fatigue_guard


@csrf_exempt
def generate_schedule(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            tasks = data.get("tasks", [])

            base_schedule = []

            for task in tasks:
                task_name = task.get("name")

                if not task_name:
                    continue

                # Estimate cognitive load
                load = estimate_load(task_name)

                # Automatically estimate duration
                duration = estimate_duration(load)

                structured_task = {
                    "name": task_name,
                    "duration": duration,
                    "load": load
                }

                split_sessions = ultradian_split(structured_task)
                base_schedule.extend(split_sessions)

            final_schedule = apply_fatigue_guard(base_schedule)

            total_load = sum(
                item["load"] for item in final_schedule if not item["isBreak"]
            )

            return JsonResponse({
                "schedule": final_schedule,
                "total_load": total_load
            })

        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)

    return JsonResponse({"error": "POST request required"}, status=405)
