KEYWORD_WEIGHTS = {

    "dsa": 4,
    "algorithm": 4,
    "dynamic programming": 5,
    "system design": 5,
    "architecture": 4,
    "optimization": 4,
    "analysis": 4,
    "theory": 4,
    "research": 5,
    "machine learning": 5,
    "deep learning": 5,
    "neural network": 5,
    "blockchain": 4,
    "compiler": 4,
    "operating system": 4,
    "database design": 4,

    "exam": 4,
    "midterm": 4,
    "finals": 5,
    "thesis": 5,
    "dissertation": 5,
    "proof": 4,
    "derivation": 4,
    "calculus": 4,
    "mathematics": 4,
    "statistics": 4,


    "design": 3,
    "project": 3,
    "implementation": 3,
    "develop": 3,
    "coding": 3,
    "debug": 3,
    "refactor": 3,
    "integration": 3,
    "backend": 3,
    "frontend": 3,
    "api": 3,
    "security": 3,
    "network": 3,
    "cybersecurity": 3,
    "data structures": 3,
    "graph": 3,
    "sorting": 3,
    "optimization problem": 3,
    "architecture review": 3,

    # Academic moderate-heavy
    "revision": 3,
    "revise": 3,
    "study": 3,
    "prepare": 3,
    "assignment": 3,
    "presentation": 3,
    "report": 3,


    "code": 2,
    "review": 2,
    "implement": 2,
    "testing": 2,
    "unit test": 2,
    "documentation": 2,
    "planning": 2,
    "brainstorm": 2,
    "discussion": 2,
    "training": 2,
    "tutorial": 2,
    "learning": 2,
    "practice": 2,
    "exercise": 2,
    "problem solving": 2,

    "client call": 2,
    "strategy": 2,
    "proposal": 2,
    "analysis report": 2,

    "email": 1,
    "emails": 1,
    "meeting": 1,
    "standup": 1,
    "call": 1,
    "update": 1,
    "chat": 1,
    "review comments": 1,
    "notes": 1,
    "organize": 1,
    "schedule": 1,
    "planning meeting": 1,
    "status update": 1,


    "break": -1,
    "walk": -1,
    "hydrate": -1,
    "coffee": -1,
    "lunch": -1,
    "rest": -1,
    "meditation": -1,
    "exercise light": -1
}



def estimate_load(task_name):
    task_lower = task_name.lower()
    score = 3  # Base score

    for keyword, weight in KEYWORD_WEIGHTS.items():
        if keyword in task_lower:
            score += weight

    return score


def estimate_duration(load_score):
    """
    Automatically determine duration based on cognitive load.
    """
    if load_score >= 12:
        return 120
    elif load_score >= 8:
        return 90
    elif load_score >= 5:
        return 60
    else:
        return 30
