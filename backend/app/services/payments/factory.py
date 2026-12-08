"""Creating the payment provider (Factory Method).

PaymentProviderFactory is the creator: create_provider() is the factory method and
provider() uses it. MockPaymentProviderFactory is the concrete creator that makes
MockPaymentProvider. The products are in providers.py.

PaymentService uses whatever provider the factory returns. A real gateway
(LiqPay, Stripe) would be one more provider, one more factory and a line in
FACTORIES; the service, the API and the states don't change. Which provider is
used comes from the PAYMENT_PROVIDER setting.
"""

from abc import ABC, abstractmethod

from app.services.payments.providers import MockPaymentProvider, PaymentProvider


class UnknownPaymentProviderError(Exception):
    pass


class PaymentProviderFactory(ABC):
    """Creator."""

    def __init__(self) -> None:
        self._provider: PaymentProvider | None = None

    @abstractmethod
    def create_provider(self) -> PaymentProvider:
        """The factory method: subclasses decide which provider to build."""

    def provider(self) -> PaymentProvider:
        """The provider for this unit of work, created on first use."""
        if self._provider is None:
            self._provider = self.create_provider()
        return self._provider


class MockPaymentProviderFactory(PaymentProviderFactory):
    """Concrete creator for the demo provider."""

    def create_provider(self) -> PaymentProvider:
        return MockPaymentProvider()


FACTORIES: dict[str, type[PaymentProviderFactory]] = {
    MockPaymentProvider.code: MockPaymentProviderFactory,
}


def payment_provider_factory(name: str) -> PaymentProviderFactory:
    """Pick the creator configured in settings (PAYMENT_PROVIDER)."""
    try:
        return FACTORIES[name]()
    except KeyError:
        raise UnknownPaymentProviderError(f"Unknown payment provider '{name}'") from None
