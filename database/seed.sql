
BEGIN;

-- =====================================================
-- 1. USERS: 150 fictional Indian users
-- 50 first names x 3 surnames = 150 users
-- =====================================================

INSERT INTO users (name, email, hashed_password)
SELECT
    first_name || ' ' || surname,
    'seed.user' || LPAD(
        ROW_NUMBER() OVER (ORDER BY first_no, surname_no)::text,
        3,
        '0'
    ) || '@example.com',
    '$argon2id$placeholder_test_hash'
FROM
    (VALUES
        (1,'Aarav'), (2,'Aditya'), (3,'Arjun'),
        (4,'Rohan'), (5,'Rahul'), (6,'Karan'),
        (7,'Vikram'), (8,'Ankit'), (9,'Saurabh'),
        (10,'Aman'), (11,'Mohit'), (12,'Nikhil'),
        (13,'Abhishek'), (14,'Deepak'), (15,'Varun'),
        (16,'Akash'), (17,'Shivam'), (18,'Manish'),
        (19,'Harsh'), (20,'Yash'), (21,'Meera'),
        (22,'Nisha'), (23,'Simran'), (24,'Divya'),
        (25,'Tanvi'), (26,'Muskan'), (27,'Sakshi'),
        (28,'Anjali'), (29,'Khushi'), (30,'Isha'),
        (31,'Dev'), (32,'Kabir'), (33,'Aryan'),
        (34,'Dhruv'), (35,'Pranav'), (36,'Siddharth'),
        (37,'Ayush'), (38,'Rajat'), (39,'Gaurav'),
        (40,'Ishita'), (41,'Sanya'), (42,'Palak'),
        (43,'Aarohi'), (44,'Manya'), (45,'Navya'),
        (46,'Avni'), (47,'Myra'), (48,'Diya'),
        (49,'Anika'), (50,'Raghav')
    ) AS first_names(first_no, first_name)
CROSS JOIN
    (VALUES
        (1,'Sharma'),
        (2,'Verma'),
        (3,'Singh')
    ) AS surnames(surname_no, surname);

-- =====================================================
-- 2. EXERCISES: 30 exercise definitions
-- =====================================================

INSERT INTO exercise (name, description, category, muscle_group)
VALUES
('Bench Press', 'Barbell chest press', 'Strength', 'Chest'),
('Incline Dumbbell Press', 'Incline chest press with dumbbells', 'Strength', 'Chest'),
('Chest Fly', 'Chest isolation exercise', 'Isolation', 'Chest'),
('Push Up', 'Bodyweight chest exercise', 'Bodyweight', 'Chest'),
('Cable Crossover', 'Cable chest isolation', 'Isolation', 'Chest'),

('Squat', 'Barbell back squat', 'Strength', 'Legs'),
('Leg Press', 'Machine leg press', 'Strength', 'Legs'),
('Leg Extension', 'Quadriceps isolation', 'Isolation', 'Quadriceps'),
('Romanian Deadlift', 'Hip hinge exercise', 'Strength', 'Hamstrings'),
('Calf Raise', 'Calf strengthening exercise', 'Isolation', 'Calves'),

('Deadlift', 'Conventional barbell deadlift', 'Strength', 'Back'),
('Pull Up', 'Bodyweight vertical pull', 'Bodyweight', 'Back'),
('Lat Pulldown', 'Cable vertical pull', 'Strength', 'Back'),
('Seated Cable Row', 'Horizontal pulling exercise', 'Strength', 'Back'),
('Barbell Row', 'Bent over barbell row', 'Strength', 'Back'),

('Overhead Press', 'Standing shoulder press', 'Strength', 'Shoulders'),
('Lateral Raise', 'Dumbbell lateral shoulder raise', 'Isolation', 'Shoulders'),
('Front Raise', 'Dumbbell front shoulder raise', 'Isolation', 'Shoulders'),
('Face Pull', 'Cable rear delt exercise', 'Isolation', 'Shoulders'),
('Reverse Fly', 'Rear shoulder isolation', 'Isolation', 'Shoulders'),

('Barbell Curl', 'Biceps curl with barbell', 'Isolation', 'Biceps'),
('Hammer Curl', 'Neutral grip dumbbell curl', 'Isolation', 'Biceps'),
('Preacher Curl', 'Supported biceps curl', 'Isolation', 'Biceps'),
('Triceps Pushdown', 'Cable triceps exercise', 'Isolation', 'Triceps'),
('Skull Crusher', 'Lying triceps extension', 'Isolation', 'Triceps'),

('Plank', 'Core stability exercise', 'Bodyweight', 'Core'),
('Crunch', 'Abdominal exercise', 'Bodyweight', 'Abs'),
('Hanging Leg Raise', 'Hanging abdominal exercise', 'Bodyweight', 'Abs'),
('Russian Twist', 'Rotational core exercise', 'Bodyweight', 'Core'),
('Mountain Climber', 'Dynamic core exercise', 'Bodyweight', 'Core');

-- =====================================================
-- 3. WORKOUT PLANS: One plan per user
-- =====================================================

INSERT INTO workout_plan
    (workout_name, schedule_workout, is_pending, comment)

SELECT
    CASE MOD(u.id, 5)
        WHEN 0 THEN 'Push Day'
        WHEN 1 THEN 'Pull Day'
        WHEN 2 THEN 'Leg Day'
        WHEN 3 THEN 'Upper Body'
        ELSE 'Full Body'
    END,

    CASE
        WHEN MOD(u.id, 4) = 2
            THEN NOW() - INTERVAL '2 days'
        WHEN MOD(u.id, 4) = 3
            THEN NOW() - INTERVAL '1 day'
        ELSE NOW() + (MOD(u.id, 14) + 1) * INTERVAL '1 day'
    END,

    CASE MOD(u.id, 4)
        WHEN 0 THEN 'Scheduled'::is_pending_t
        WHEN 1 THEN 'completed'::is_pending_t
        WHEN 2 THEN 'skipped'::is_pending_t
        ELSE 'cancelled'::is_pending_t
    END,

    'seed:user:' || u.id

FROM users u
WHERE u.email LIKE 'seed.user%@example.com';

-- =====================================================
-- 4. USER-WORKOUT ASSOCIATIONS
-- =====================================================

INSERT INTO users_workout_plan_table (user_id, workout_id)

SELECT
    u.id,
    wp.id
FROM users u
JOIN workout_plan wp
    ON wp.comment = 'seed:user:' || u.id
WHERE u.email LIKE 'seed.user%@example.com';

-- =====================================================
-- 5. PLANNED EXERCISES
-- Three exercises per workout plan
-- =====================================================

WITH ranked_plans AS (
    SELECT
        id,
        ROW_NUMBER() OVER (ORDER BY id) AS plan_no
    FROM workout_plan
    WHERE comment LIKE 'seed:user:%'
)
INSERT INTO workout_exercise_table
    (workout_id, exercise_id, sets, reps, weight)

SELECT
    rp.id,
    selected_exercise.id,
    3 + MOD(rp.plan_no + slot.slot_no, 2),
    8 + MOD(rp.plan_no + slot.slot_no, 5),
    20 + MOD(rp.plan_no * 5 + slot.slot_no * 10, 100)

FROM ranked_plans rp
CROSS JOIN generate_series(1, 3) AS slot(slot_no)

JOIN LATERAL (
    SELECT e.id
    FROM exercise e
    ORDER BY e.id
    OFFSET MOD(
        rp.plan_no + slot.slot_no - 2,
        30
    )
    LIMIT 1
) AS selected_exercise ON TRUE;

-- =====================================================
-- 6. LOGGED EXERCISES
-- Only completed workout plans receive logs.
-- One row per exercise in this current schema.
-- =====================================================

WITH completed_plans AS (
    SELECT
        wp.id AS workout_id,
        ROW_NUMBER() OVER (ORDER BY wp.id) AS plan_no
    FROM workout_plan wp
    WHERE wp.comment LIKE 'seed:user:%'
      AND wp.is_pending = 'completed'
)
INSERT INTO logged_exercise
    (workout_id, exercise_id, sets, reps, weight, timestamps)

SELECT
    cp.workout_id,
    we.exercise_id,
    3 + MOD(cp.plan_no, 2),
    8 + MOD(cp.plan_no, 5),
    20 + MOD(cp.plan_no * 5, 100),
    NOW() - (cp.plan_no % 30 + 1) * INTERVAL '1 day'

FROM completed_plans cp
JOIN workout_exercise_table we
    ON we.workout_id = cp.workout_id;

COMMIT;
