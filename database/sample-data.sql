-- Sample data. All people, prices and tournaments here are made up.
-- Every demo account uses the password: demo1234
-- CURDATE() is today, so the sample data never looks old.

INSERT INTO users (id, name, email, phone, password_hash, role, points) VALUES
  (1, 'Farhana Kabir', 'admin@adda.test',   '01700000001', '$2b$10$yh4jTXam9cidj/KhZKgNkuF/nIHllC.xnWLNAjaROL0UyAxlitok2', 'admin',   0),
  (2, 'Imran Hossain', 'manager@adda.test', '01700000002', '$2b$10$yh4jTXam9cidj/KhZKgNkuF/nIHllC.xnWLNAjaROL0UyAxlitok2', 'manager', 0),
  (3, 'Tanvir Ahmed',  'player@adda.test',  '01700000003', '$2b$10$yh4jTXam9cidj/KhZKgNkuF/nIHllC.xnWLNAjaROL0UyAxlitok2', 'player',  240),
  (4, 'Nusrat Jahan',  'nusrat@adda.test',  '01700000004', '$2b$10$yh4jTXam9cidj/KhZKgNkuF/nIHllC.xnWLNAjaROL0UyAxlitok2', 'player',  120),
  (5, 'Shafin Alam',   'shafin@adda.test',  '01700000005', '$2b$10$yh4jTXam9cidj/KhZKgNkuF/nIHllC.xnWLNAjaROL0UyAxlitok2', 'player',  60),
  (6, 'Mehedi Hasan',  'mehedi@adda.test',  '01700000006', '$2b$10$yh4jTXam9cidj/KhZKgNkuF/nIHllC.xnWLNAjaROL0UyAxlitok2', 'player',  0),
  (7, 'Ayesha Siddika','ayesha@adda.test',  '01700000007', '$2b$10$yh4jTXam9cidj/KhZKgNkuF/nIHllC.xnWLNAjaROL0UyAxlitok2', 'player',  80),
  (8, 'Rakib Islam',   'rakib@adda.test',   '01700000008', '$2b$10$yh4jTXam9cidj/KhZKgNkuF/nIHllC.xnWLNAjaROL0UyAxlitok2', 'player',  20);

INSERT INTO zones (id, name, price_day, price_night, weekend_extra) VALUES
  (1, 'PC zone',    200, 240, 40),
  (2, 'PS5 zone',   300, 360, 60),
  (3, 'Squad room', 700, 840, 100);

INSERT INTO seats (zone_id, label) VALUES
  (1,'PC-01'),(1,'PC-02'),(1,'PC-03'),(1,'PC-04'),(1,'PC-05'),(1,'PC-06'),(1,'PC-07'),(1,'PC-08'),(1,'PC-09'),(1,'PC-10'),
  (1,'PC-11'),(1,'PC-12'),(1,'PC-13'),(1,'PC-14'),(1,'PC-15'),(1,'PC-16'),(1,'PC-17'),(1,'PC-18'),(1,'PC-19'),(1,'PC-20'),
  (2,'PS5-01'),(2,'PS5-02'),(2,'PS5-03'),(2,'PS5-04'),(2,'PS5-05'),(2,'PS5-06'),
  (3,'Room A'),(3,'Room B');

INSERT INTO slots (id, start_time, end_time) VALUES
  (1,'10:00','12:00'),(2,'12:00','14:00'),(3,'14:00','16:00'),(4,'16:00','18:00'),(5,'18:00','20:00'),(6,'20:00','22:00');

INSERT INTO games (id, zone_id, name, genre, team_size, photo, description) VALUES
  (1, 2, 'EA Sports FC 26', 'Football',      2, '/photos/football.jpg',    'Football on the big screen. Play one against one with a friend or a random opponent.'),
  (2, 1, 'PUBG',            'Battle royale', 4, '/photos/lan.jpg',         'Drop in as a squad of four and be the last team standing.'),
  (3, 1, 'Battlefield 6',   'Shooter',       4, '/photos/shooter.jpg',     'Big maps, vehicles and squads of four working together.'),
  (4, 2, 'Tekken 8',        'Fighting',      2, '/photos/controllers.jpg', 'One against one fighting. Easy to start, hard to master.'),
  (5, 1, 'Apex Legends',    'Battle royale', 3, '/photos/esports.jpg',     'Fast battle royale in squads of three. Every legend has a different skill.'),
  (6, 1, 'Valorant',        'Shooter',       5, '/photos/pc-room.jpg',     'Five against five. Plan with your team, then hold your nerve.'),
  (7, 2, 'Mortal Kombat 1', 'Fighting',      2, '/photos/console.jpg',     'Fighting game with short, hard rounds. Good for a quick rematch.'),
  (8, 1, 'Counter-Strike 2','Shooter',       5, '/photos/tournament.jpg',  'The classic five against five shooter. Aim, timing and teamwork.');

INSERT INTO coupons (code, percent_off, expires_on, is_active) VALUES
  ('ADDA10',  10, CURDATE() + INTERVAL 60 DAY, 1),
  ('STUDENT', 20, CURDATE() + INTERVAL 30 DAY, 1),
  ('OLD50',   50, CURDATE() - INTERVAL 5 DAY,  1);

INSERT INTO wishlist (user_id, game_id) VALUES (3, 1), (3, 5), (4, 2);

INSERT INTO squads (id, game_id, slot_id, play_date, status) VALUES
  (1, 2, 5, CURDATE() + INTERVAL 1 DAY, 'open'),
  (2, 1, 4, CURDATE() + INTERVAL 1 DAY, 'open'),
  (3, 3, 6, CURDATE() + INTERVAL 2 DAY, 'open');
INSERT INTO squad_members (squad_id, user_id) VALUES (1,4),(1,5),(1,6),(2,7),(3,8),(3,5);
INSERT INTO messages (squad_id, user_id, text) VALUES
  (1, 4, 'Hi, anyone good with snipers?'),
  (1, 5, 'I can drive. Nusrat takes the sniper.');

INSERT INTO tournaments (id, game_id, title, starts_at, max_teams, entry_fee, prize, status) VALUES
  (1, 1, 'FC 26 one-on-one cup', CURDATE() + INTERVAL 11 DAY + INTERVAL 16 HOUR, 16, 200, 'Winner takes ৳2,000', 'open'),
  (2, 2, 'PUBG squad night',     CURDATE() + INTERVAL 25 DAY + INTERVAL 18 HOUR, 5,  600, 'Winners take ৳2,000', 'open'),
  (3, 4, 'Tekken Friday',        CURDATE() - INTERVAL 10 DAY + INTERVAL 18 HOUR, 8,  100, 'Winner took ৳600',    'finished');
INSERT INTO tournament_teams (tournament_id, captain_id, team_name, status, fee_paid) VALUES
  (1, 4, 'Nusrat FC',     'approved', 1),
  (1, 5, 'Shafin United', 'pending',  0),
  (2, 6, 'Dhaka Drop',    'approved', 1),
  (3, 7, 'Iron Fist',     'approved', 1);
