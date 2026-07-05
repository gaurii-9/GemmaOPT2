import re
import os
import json
from datetime import datetime

class Sanitizer:
    # Basic regexes for IPs, AWS Keys, JWTs, File Paths
    IP_REGEX = re.compile(r'\b(?:\d{1,3}\.){3}\d{1,3}\b')
    AWS_KEY_REGEX = re.compile(r'(?i)AKIA[0-9A-Z]{16}')
    JWT_REGEX = re.compile(r'eyJ[a-zA-Z0-9_-]{5,}\.eyJ[a-zA-Z0-9_-]{5,}\.[a-zA-Z0-9_-]+')
    PATH_REGEX = re.compile(r'(?i)(?:/[a-z0-9_.-]+)+/|([A-Z]:\\[^\\]+\\)+')

    @classmethod
    def sanitize(cls, text: str) -> str:
        if not text:
            return text
        text = cls.IP_REGEX.sub("[REDACTED_IP]", text)
        text = cls.AWS_KEY_REGEX.sub("[REDACTED_AWS_KEY]", text)
        text = cls.JWT_REGEX.sub("[REDACTED_JWT]", text)
        text = cls.PATH_REGEX.sub("[REDACTED_PATH]", text)
        return text

class WriteAheadLog:
    def __init__(self):
        self.wal_file = os.getenv("WAL_LOCAL_DIR", "./wal_logs.jsonl")

    def append(self, log_entry: dict):
        # Write to immutable read-only bucket (simulated by appending to file)
        try:
            with open(self.wal_file, "a") as f:
                f.write(json.dumps(log_entry) + "\n")
        except Exception:
            pass

security_wal = WriteAheadLog()
sanitizer = Sanitizer()
