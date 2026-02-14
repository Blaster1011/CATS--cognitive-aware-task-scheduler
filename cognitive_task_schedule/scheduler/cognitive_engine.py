KEYWORD_WEIGHTS = {
    "dsa": 9,
    "algorithm": 9,
    "theory": 8,
    "project": 8,
    "revise": 6,
    "study": 6,
    "practice": 5,
    "email": 3,
    "meeting": 3
}

def estimate_load(task_name):
    task_lower = task_name.lower()
    score = 5

    for keyword, weight in KEYWORD_WEIGHTS.items():
        if keyword in task_lower:
            score = weight
            break

    return score
