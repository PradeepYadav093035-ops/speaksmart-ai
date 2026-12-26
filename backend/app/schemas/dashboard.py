"""Dashboard and learning activity schemas.

These match the structure of the existing student dashboard UI
(frontend/dashboard.html & frontend/dashboard.js) so Step 2C can
replace demo data smoothly without redesigning the frontend.
"""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

ActivityCategory = Literal["Speaking", "Interview", "Grammar", "Vocabulary"]
SkillName = Literal["Grammar", "Vocabulary", "Fluency", "Pronunciation"]


class DashboardOverview(BaseModel):
    """Summary metrics for the dashboard welcome section."""

    streak_days: int = Field(..., ge=0)
    weekly_minutes: int = Field(..., ge=0)
    total_sessions: int = Field(..., ge=0)


class WeeklyActivityDay(BaseModel):
    """Practice minutes logged on a single day of the week."""

    day: Literal["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    minutes: int = Field(..., ge=0)


class SkillProgressItem(BaseModel):
    """Progress snapshot for one core communication skill."""

    name: SkillName
    score_percent: int = Field(..., ge=0, le=100)
    stage_label: str = Field(..., min_length=1, max_length=60)


class ActivityCreateRequest(BaseModel):
    """Payload to record a completed practice session."""

    title: str = Field(..., min_length=2, max_length=140)
    category: ActivityCategory
    duration_minutes: int = Field(..., ge=1, le=240)


class ActivityItem(BaseModel):
    """Saved learning activity entry returned to the dashboard."""

    id: int
    title: str
    category: ActivityCategory
    duration_minutes: int = Field(..., ge=1)
    practiced_at: datetime

    model_config = ConfigDict(from_attributes=True)
