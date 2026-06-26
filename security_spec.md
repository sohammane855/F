# Security Specification: AI Network Engineer Firestore Rules

## 1. Data Invariants
- **Device Invariants**:
  - A device must have a non-empty name, valid IP address, MAC address, status, and system identification fields.
  - Device IDs must be alphanumeric strings up to 128 characters.
  - Device update can modify configuration fields but cannot modify core immutable identifiers (e.g., ID, MAC) in an unauthorized manner.

- **AuditLog Invariants**:
  - Audit logs are immutable records. Once written, they can never be modified or deleted.
  - Every log must contain a valid timestamp, category, and outcome state.

- **Ticket Invariants**:
  - Tickets must map to an existing device and priority class.
  - Only valid status transitions are allowed: Open, In Progress, Resolved.

## 2. The "Dirty Dozen" Payloads (Vulnerability Targets)
1. **Device Overwrite/Hijack**: Attempting to set an existing device ID to arbitrary values or inject malicious fields.
2. **Device Spoof IP**: Attempting to set an invalid IP format.
3. **Log Deletion**: Attempting to delete critical system audit logs.
4. **Log Mutation**: Attempting to update or tamper with log timestamp or author parameters.
5. **Ticket Status Shortcutting**: Attempting to transition a ticket directly from Open to Resolved without validation or proper user authorization.
6. **Self-Assigned Identity Spoofing**: Attempting to modify properties under a different user's identity context.
7. **Recursive Query Scraping**: Attempting to read all collections without restrictions.
8. **Junk ID Poisoning**: Using a 10KB junk-character string as a document ID.
9. **Denial-of-Wallet (Large Payload)**: Writing a massive object (e.g. 1MB string) into description properties.
10. **Admin Privilege Self-Escalation**: Modifying internal user settings to grant unauthorized access level.
11. **Orphaned Writes**: Creating a ticket referencing a non-existent device or without updating parent relationships.
12. **Timestamp Tampering**: Injecting future or client-provided false timestamps.

## 3. The Test Runner
The test suite `firestore.rules.test.ts` covers validation checks for all collections:
- Verifies that unauthenticated reads are securely denied or correctly restricted.
- Verifies that schema rules prevent malformed device insertions or ticket state overrides.
- Verifies that audit logs can only be created, never modified or deleted.
