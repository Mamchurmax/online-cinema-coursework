"""Admin reports (Template Method).

BaseReport.build(period) is the template method. It always runs the same steps
and wraps the outcome in a ReportResult:
    collect(period)        raw rows for the period from ReportRepository;
    aggregate(raw, period) group and count them (per day, title, genre, plan);
    format(data, period)   metrics, charts and a table for the UI.
The three steps are abstract. notes(data) is a hook: remarks under the report,
empty unless a report overrides it. PopularityReport, ActivityReport and
RevenueReport only fill in the steps.

Because the order and the result shape never change, the API and the admin page
handle any report the same way.
"""

from abc import ABC, abstractmethod
from collections.abc import Callable
from datetime import UTC, datetime
from typing import ClassVar, final

from app.repositories.report_repository import ReportRepository
from app.services.reports.result import ReportBody, ReportPeriod, ReportResult


class BaseReport[RawT, DataT](ABC):
    """Abstract class of the Template Method pattern."""

    code: ClassVar[str]
    title: ClassVar[str]
    description: ClassVar[str]

    def __init__(
        self,
        repository: ReportRepository,
        clock: Callable[[], datetime] = lambda: datetime.now(UTC),
    ) -> None:
        self._repository = repository
        self._clock = clock

    @final
    def build(self, period: ReportPeriod) -> ReportResult:
        """The template method: subclasses change the steps, never their order."""
        raw = self.collect(period)
        data = self.aggregate(raw, period)
        body = self.format(data, period)
        return ReportResult(
            code=self.code,
            title=self.title,
            period=period,
            generated_at=self._clock(),
            metrics=body.metrics,
            charts=body.charts,
            table=body.table,
            notes=self.notes(data),
        )

    @abstractmethod
    def collect(self, period: ReportPeriod) -> RawT:
        """Step 1: raw rows from the database."""

    @abstractmethod
    def aggregate(self, raw: RawT, period: ReportPeriod) -> DataT:
        """Step 2: grouped numbers."""

    @abstractmethod
    def format(self, data: DataT, period: ReportPeriod) -> ReportBody:
        """Step 3: metrics, charts and a table for the UI."""

    def notes(self, data: DataT) -> list[str]:
        """Hook: remarks about how the numbers were obtained."""
        return []
