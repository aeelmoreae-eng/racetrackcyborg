-- RaceTrackCyborg database values. Load schema.sql first, then this file.
BEGIN;

-- User: 5 row(s)
INSERT INTO "User" ("id", "name", "email", "emailVerified", "image", "passwordHash", "role", "createdAt", "updatedAt") VALUES ('cmxtpjqmo0001tm83onv5wcge', 'Andrew Elmore', 'operator@racetrackcyborg.com', NULL, NULL, '$2a$12$9nlX7RupqiToTEk4wYPuVe9sObvK3F1qm/xhE0AO6JBEX6KtTzTI6', 'OPERATOR', '2026-12-19T00:57:37.68', '2026-12-19T00:57:37.68');
INSERT INTO "User" ("id", "name", "email", "emailVerified", "image", "passwordHash", "role", "createdAt", "updatedAt") VALUES ('cmxtpn74c0000tmpf340d1m0d', 'Test User', 'smoke+a05230cf@example.com', NULL, NULL, '$2a$12$zQI9o0EZPEdzsSuPqNbmDOZOQ7qqPpFk7gIaV8caTFD1fP8NUqjZS', 'DRIVER', '2026-12-19T01:00:19.02', '2026-12-19T01:00:19.02');
INSERT INTO "User" ("id", "name", "email", "emailVerified", "image", "passwordHash", "role", "createdAt", "updatedAt") VALUES ('cmxtpnf8r0001tmpfz74yag3m', 'Test User', 'testuser0bhlzas4@example.com', NULL, NULL, '$2a$12$q5YtdCRdmC.oYP9GpmMGRegpfOuHLZaixU34uBnhXdLNZX32uXErO', 'DRIVER', '2026-12-19T01:00:29.548', '2026-12-19T01:00:29.548');
INSERT INTO "User" ("id", "name", "email", "emailVerified", "image", "passwordHash", "role", "createdAt", "updatedAt") VALUES ('cmxtpwok90000tmvcm1c4v0kj', 'Test User', 'smoke+8537ea8e@example.com', NULL, NULL, '$2a$12$9eEGEGRZ5xUwtO.aQ1b2VOK42AsmBj4T4r5f.KMRLym3xllRhIKsi', 'DRIVER', '2026-12-19T01:07:41.529', '2026-12-19T01:07:41.529');
INSERT INTO "User" ("id", "name", "email", "emailVerified", "image", "passwordHash", "role", "createdAt", "updatedAt") VALUES ('cmxtpwxym0001tmvc69drvpb0', 'Test User', 'testuser139n5eg0@example.com', NULL, NULL, '$2a$12$11djAgcF9IKWlYQwbI8f9.cjttIpfTwJ/Xglfy81DF.Qi1LAugqsK', 'DRIVER', '2026-12-19T01:07:53.711', '2026-12-19T01:07:53.711');

-- Account: 0 row(s)

-- VerificationToken: 0 row(s)

-- Car: 4 row(s)
INSERT INTO "Car" ("id", "name", "carNumber", "deviceToken", "esp32DeviceId", "color", "isOnline", "isEnabled", "lastSeenAt", "batteryLevel", "rssi", "speedLimit", "steeringCenter", "steeringMin", "steeringMax", "steeringTrim", "failsafeTimeoutMs", "createdAt", "updatedAt") VALUES ('cmxtpjqmx0002tm83vqnsr685', 'Lightning', 1, 'cmxtpjqmx0003tm83ds2sj8wg', NULL, '#00FF88', FALSE, TRUE, NULL, 100, 0, 100, 90, 45, 135, 0, 500, '2026-12-19T00:57:37.689', '2026-12-19T00:57:37.689');
INSERT INTO "Car" ("id", "name", "carNumber", "deviceToken", "esp32DeviceId", "color", "isOnline", "isEnabled", "lastSeenAt", "batteryLevel", "rssi", "speedLimit", "steeringCenter", "steeringMin", "steeringMax", "steeringTrim", "failsafeTimeoutMs", "createdAt", "updatedAt") VALUES ('cmxtpjqna0004tm83jid0qsm0', 'Thunder', 2, 'cmxtpjqna0005tm83k6zqk8ae', NULL, '#00D4FF', FALSE, TRUE, NULL, 100, 0, 100, 90, 45, 135, 0, 500, '2026-12-19T00:57:37.703', '2026-12-19T00:57:37.703');
INSERT INTO "Car" ("id", "name", "carNumber", "deviceToken", "esp32DeviceId", "color", "isOnline", "isEnabled", "lastSeenAt", "batteryLevel", "rssi", "speedLimit", "steeringCenter", "steeringMin", "steeringMax", "steeringTrim", "failsafeTimeoutMs", "createdAt", "updatedAt") VALUES ('cmxtpjqnj0006tm832p0a5p08', 'Blaze', 3, 'cmxtpjqnj0007tm839s1w2ea1', NULL, '#FF6B35', FALSE, TRUE, NULL, 100, 0, 100, 90, 45, 135, 0, 500, '2026-12-19T00:57:37.712', '2026-12-19T00:57:37.712');
INSERT INTO "Car" ("id", "name", "carNumber", "deviceToken", "esp32DeviceId", "color", "isOnline", "isEnabled", "lastSeenAt", "batteryLevel", "rssi", "speedLimit", "steeringCenter", "steeringMin", "steeringMax", "steeringTrim", "failsafeTimeoutMs", "createdAt", "updatedAt") VALUES ('cmxtpjqns0008tm83zhyzlcgd', 'Shadow', 4, 'cmxtpjqns0009tm8351swf0zh', NULL, '#A855F7', FALSE, TRUE, NULL, 100, 0, 100, 90, 45, 135, 0, 500, '2026-12-19T00:57:37.72', '2026-12-19T00:57:37.72');

-- RaceSession: 0 row(s)

-- LapTime: 0 row(s)

-- AuthSession: 0 row(s)

-- ContactSubmission: 0 row(s)
COMMIT;
