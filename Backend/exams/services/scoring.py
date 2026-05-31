def rank_attempts(attempts):
    return sorted(
        attempts,
        key=lambda attempt: (-attempt.score, attempt.duration_seconds, attempt.submitted_at or attempt.created_at),
    )

