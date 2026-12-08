"""Domain events (Observer).

EventBus is the subject: it keeps a list of listeners per event type and calls
them on publish(). The observers live in listeners.py (statistics, notifications,
subscription activation).

Publishers such as WatchHistoryService and PaymentService just call publish() and
don't know who is listening. A new reaction, say an e-mail after a payment, is a
new listener subscribed in setup.py; the publisher stays as it is.

Listeners run synchronously inside the publisher's transaction. If one fails, the
whole operation is rolled back, so we never end up with a paid payment and no
subscription.
"""

import logging
from collections import defaultdict
from collections.abc import Callable
from typing import Protocol

from app.services.events.events import DomainEvent

logger = logging.getLogger(__name__)

Listener = Callable[[DomainEvent], None]


class EventPublisher(Protocol):
    """What publishers depend on: only the ability to publish."""

    def publish(self, event: DomainEvent) -> None: ...


class EventBus(EventPublisher):
    """Subject of the Observer pattern."""

    def __init__(self) -> None:
        self._listeners: dict[type[DomainEvent], list[Listener]] = defaultdict(list)

    def subscribe(self, event_type: type[DomainEvent], listener: Listener) -> None:
        self._listeners[event_type].append(listener)

    def unsubscribe(self, event_type: type[DomainEvent], listener: Listener) -> None:
        self._listeners[event_type].remove(listener)

    def publish(self, event: DomainEvent) -> None:
        listeners = list(self._listeners[type(event)])
        logger.debug("Publishing %s to %d listener(s)", type(event).__name__, len(listeners))
        for listener in listeners:
            listener(event)


class NullPublisher(EventPublisher):
    """Publisher that ignores events — for scripts and tests that do not need them."""

    def publish(self, event: DomainEvent) -> None:
        pass
