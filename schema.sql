CREATE TABLE IF NOT EXISTS tracker (
 household TEXT NOT NULL,
 player INTEGER NOT NULL CHECK(player IN (0,1)),
 revision INTEGER NOT NULL,
 document TEXT NOT NULL,
 PRIMARY KEY(household, player)
);
