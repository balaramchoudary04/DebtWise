"""Encrypts Plaid access tokens before they are stored."""
import os

from cryptography.fernet import Fernet


def _fernet() -> Fernet:
    return Fernet(os.environ["PLAID_TOKEN_KEY"].encode())


def encrypt(value: str) -> str:
    return _fernet().encrypt(value.encode()).decode()


def decrypt(value: str) -> str:
    return _fernet().decrypt(value.encode()).decode()
