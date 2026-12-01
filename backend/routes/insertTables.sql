USE centralbookings_db;

-- 1. CONTACT (auto-generates CONTACT_ID 1..6)
INSERT INTO CONTACT (
    CONTACT_FIRST_NAME,
    CONTACT_MIDDLE_INITIAL,
    CONTACT_LAST_NAME,
    CONTACT_EMAIL,
    CONTACT_NUMBER
) VALUES
    ('Jiancarlo Rafael', NULL, 'Cortes', 'jiancarlo.rafael.cortes@student.ateneo.edu', '1234567801'),
    ('Cedric', 'D', 'Florin', 'cedric.florin@student.ateneo.edu', '09608674794'),
    ('Kristin Faith', NULL, 'Palencia', 'kristin.faith.palencia@student.ateneo.edu', '09876543210'),
    ('Venicci Mikhail', NULL, 'Palmiano', 'venicci.mikhail.palmiano@student.ateneo.edu', '12121212121'),
    ('Juan', 'A', 'Dela Cruz', 'juan.delacruz@student.ateneo.edu', '23232323232'),
	('Maria Angelica', 'L', 'Reyes', 'maria.angelica.reyes@student.ateneo.edu', '09171234567');

-- 2. ORGANIZER (auto-generates ORGANIZER_ID 1..6)
INSERT INTO ORGANIZER (
    CONTACT_ID,
    ORGANIZER_NAME,
    ORGANIZER_STREET,
    ORGANIZER_BARANGAY,
    ORGANIZER_CITY,
    ORGANIZER_PROVINCE,
    ORGANIZER_TYPE
) VALUES
    (1, 'Smith Publishing', '142 Katipunan Ave', 'Loyola Heights', 'Quezon City', 'Metro Manila', 'Publisher'),
    (2, 'Collegium of Music', '88 University Rd', 'UP Campus', 'Quezon City', 'Metro Manila', 'Academic Organization'),
    (3, 'Metro Commuters Organization', '25 Ayala Ave', 'Bel-Air', 'Makati', 'Metro Manila', 'Civic Group'),
    (4, 'Katipunan Debating Union', '56 Xavierville Ave', 'Loyola Heights', 'Quezon City', 'Metro Manila', 'Student Organization'),
    (5, 'Philippine Archive Collective', '19 Taft Ave', 'Ermita', 'Manila', 'Metro Manila', 'Cultural Institution'),
    (6, 'Ateneo Entrepreneurs Guild', '12 Rizal St', 'Loyola Heights', 'Quezon City', 'Metro Manila', 'Student Organization');

-- 3. LOCATION (auto-generates LOCATION_ID 1..6)
INSERT INTO LOCATION (
    LOCATION_BUILDING,
    LOCATION_ROOM_NUMBER,
    LOCATION_NAME,
    LOCATION_CAPACITY
) VALUES
    ('Pridehall', NULL, 'Pridehall Theater', 250),
    ('Convergence Center', 107, 'Room 107, Convergence Center', 60),
    ('Bellarmine Building', NULL, 'BEL201', 30),
    ('Faura Hall', 204, 'Room 204, Faura Hall', 45),
    ('Rizal Library', NULL, 'Rizal Library Auditorium', 180),
    ('Gonzaga Hall', 301, 'Room 301, Gonzaga Hall', 100);

-- 4. ACTIVITY (auto-generates ACTIVITY_ID 1..6)
INSERT INTO ACTIVITY (
    ORGANIZER_ID,
    ACTIVITY_TITLE,
    ACTIVITY_DESCRIPTION,
    EXPECTED_PARTICIPANTS
) VALUES
    (1, 'Wordsmithing and Writing in the Modern Era', 'Discussion on contemporary writing craft and publishing.', 175),
    (2, '"Blast from the Past": A History of Pop Music', 'Exploration of major eras and shifts in popular music.', 32),
    (3, 'Fanfiction to Classics: Literature and Context Analysis', 'Analyzing how fan works and adaptations interact with classic texts.', 259),
    (4, 'Beginner''s Guide to Commuting in the Metro', 'Practical walkthrough of transit routes, fares, and commuting tips.', 38),
    (5, 'Public Policy and Urban Mobility Forum', 'Structured debate and panel on transit corridors and city planning.', 120),
    (6, 'Startup Pitching 101: Ideas Unbound', 'Workshop on building and delivering a compelling startup pitch.', 80);

-- 5. PARTICIPANT (auto-generates ID_NUMBER 1..6)
INSERT INTO PARTICIPANT (
    PARTICIPANT_FIRST_NAME,
    PARTICIPANT_MIDDLE_INITIAL,
    PARTICIPANT_LAST_NAME,
    PARTICIPANT_BIRTH_DATE,
    PARTICIPANT_DEPARTMENT,
    PARTICIPANT_TYPE
) VALUES
    ('Joaquin', 'R', 'Mendoza', '2004-05-14', 'Department of Information and Computer Science', 'Student'),
    ('Sophia', NULL, 'Tan', '2003-11-02', 'Department of Information and Computer Science', 'Student'),
    ('Daniel', 'A', 'Cruz', '1992-08-21', 'Department of Information and Computer Science', 'Student'),
    ('Patricia', 'S', 'Villanueva', '1998-03-19', 'Communication Studies', 'Faculty'),
    ('Gabriel', 'N', 'Torres', '2005-01-27', 'Information Systems', 'Student'),
    ('Jessica', 'O', 'Sugay', '1972-11-19', 'Department of Biology', 'Faculty');

-- 6. ACTIVITY_SCHEDULE (auto-generates SCHEDULE_ID 1..6)
INSERT INTO ACTIVITY_SCHEDULE (
    ACTIVITY_ID,
    LOCATION_ID,
    SCHEDULE_DATE,
    SCHEDULE_START_TIME,
    SCHEDULE_END_TIME
) VALUES
    (1, 1, '2026-12-05', '13:00:00', '15:00:00'),
    (2, 2, '2026-12-05', '15:30:00', '18:00:00'),
    (3, 3, '2026-12-07', '09:00:00', '11:00:00'),
    (4, 2, '2026-12-07', '10:00:00', '12:30:00'),
    (5, 5, '2026-12-10', '14:00:00', '16:30:00'),
    (6, 6, '2026-11-27', '13:00:00', '16:00:00');

-- 7. ACTIVITY_BOOKING (auto-generates BOOKING_NUMBER 1..6)
INSERT INTO ACTIVITY_BOOKING (
    SCHEDULE_ID,
    ID_NUMBER,
    HAS_ATTENDED
) VALUES
    (1, 1, TRUE),
    (1, 4, FALSE),
    (2, 2, TRUE),
    (4, 3, FALSE),
    (5, 5, FALSE),
    (6, 6, TRUE);