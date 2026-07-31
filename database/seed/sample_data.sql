-- Sample data so the frontend has something to display while building

INSERT INTO dishes (name, description, price, meal_period, image_url) VALUES
('Grilled Salmon Salad', 'Fresh salmon, greens, citrus dressing', 14.50, 'lunch', '/assets/images/menu/grilled-salmon-salad.jpg'),
('Herb Roasted Chicken', 'Free-range chicken, herb butter', 16.00, 'dinner', '/assets/images/menu/herb-roasted-chicken.jpg'),
('Creamy Carbonara', 'Classic pasta, egg, pancetta', 15.00, 'dinner', '/assets/images/menu/creamy-carbonara.jpg'),
('Avocado Toast', 'Sourdough, smashed avocado, chili flakes', 9.50, 'breakfast', '/assets/images/menu/avocado-toast.jpg');

INSERT INTO tables (table_number, status) VALUES
(1, 'empty'), (2, 'empty'), (3, 'empty'), (4, 'empty');