from django.apps import AppConfig
from django.db.backends.signals import connection_created


def configure_sqlite(sender, connection, **kwargs):
    if connection.vendor == "sqlite":
        with connection.cursor() as cursor:
            cursor.execute("PRAGMA journal_mode=WAL")


class BankConfig(AppConfig):
    name = "bank"
    verbose_name = "云端题库"

    def ready(self):
        connection_created.connect(configure_sqlite, dispatch_uid="bank.sqlite_wal")
