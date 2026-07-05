import os
from security_pipeline import sanitizer, security_wal

def test_sanitization():
    print("Testing Sanitizer...")
    text_with_secrets = "Error connecting to 192.168.1.10. Using AWS Key AKIA1234567890ABCDEF and JWT eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c on path /Users/admin/secrets/"
    
    sanitized = sanitizer.sanitize(text_with_secrets)
    print("Original:", text_with_secrets)
    print("Sanitized:", sanitized)
    
    assert "[REDACTED_IP]" in sanitized, "IP not redacted"
    assert "[REDACTED_AWS_KEY]" in sanitized, "AWS Key not redacted"
    assert "[REDACTED_JWT]" in sanitized, "JWT not redacted"
    assert "[REDACTED_PATH]" in sanitized, "Path not redacted"
    
    assert "192.168.1.10" not in sanitized
    assert "AKIA" not in sanitized
    assert "eyJ" not in sanitized
    assert "/Users/admin/secrets/" not in sanitized
    print("Sanitization test passed!\n")

def test_wal():
    print("Testing Write-Ahead Log...")
    if os.path.exists("./wal_logs.jsonl"):
        os.remove("./wal_logs.jsonl")
    
    payload = {"test": "data", "value": 42}
    security_wal.append(payload)
    
    with open("./wal_logs.jsonl", "r") as f:
        content = f.read()
        print("WAL Content:")
        print(content)
        assert "{\"test\": \"data\", \"value\": 42}" in content, "Payload not written to WAL"
    print("WAL test passed!\n")
    
if __name__ == "__main__":
    test_sanitization()
    test_wal()
