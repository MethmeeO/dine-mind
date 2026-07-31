const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'dine_mind.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
    return;
  }
  console.log('Connected to the database.');
});

db.serialize(() => {
  db.run("UPDATE dishes SET image = '/images/menu-opu-fish.png' WHERE name LIKE '%Opu Fish%'");
  db.run("UPDATE dishes SET image = '/images/menu-greek-salad.png' WHERE name LIKE '%Greek Salad%'");
  db.run("UPDATE dishes SET image = '/images/menu-pumpkin-risotto.png' WHERE name LIKE '%Butternut Pumpkin Soup%'");
  db.run("UPDATE dishes SET image = '/images/menu-mango-mojito.jpg' WHERE name LIKE '%Herbed Berry Passion%'");
  db.run("UPDATE dishes SET image = '/images/menu-margarita.png' WHERE name LIKE '%Smoked Old Fashioned%'", (err) => {
    if (err) {
      console.error('Error updating:', err.message);
    } else {
      console.log('All image paths successfully updated!');
    }
    db.close();
  });
});