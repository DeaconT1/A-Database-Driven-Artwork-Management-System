DROP TABLE Exhibited_in;
DROP TABLE images;
DROP TABLE Photograph;
DROP TABLE Sculpture;
DROP TABLE Painting;
DROP TABLE Artwork2;
DROP TABLE Artwork1;
DROP TABLE Artist;
DROP TABLE Owner2;
DROP TABLE Owner1;
DROP TABLE Movement;
DROP TABLE Theme;
DROP TABLE Exhibition;
DROP TABLE Venue;
DROP TABLE Period;

------------------------------------------------------------
-- CREATE TABLES
------------------------------------------------------------

CREATE TABLE Period (
  p_name   VARCHAR2(20) PRIMARY KEY,
  range    VARCHAR2(20),
  location VARCHAR2(50)
);

CREATE TABLE Movement (
  m_name VARCHAR2(50) PRIMARY KEY,
  p_name VARCHAR2(20),
  FOREIGN KEY (p_name) REFERENCES Period(p_name) 
);

CREATE TABLE Theme (
  t_name      VARCHAR2(20) PRIMARY KEY,
  description VARCHAR2(100),
  keyword     VARCHAR2(20)
);

CREATE TABLE Owner1 (
  o_name VARCHAR2(50) PRIMARY KEY,
  type  VARCHAR2(20)
);

CREATE TABLE Owner2 (
  owner_id INTEGER PRIMARY KEY,
  o_name   VARCHAR2(50)
);

CREATE TABLE Artist (
  artist_id  INTEGER PRIMARY KEY,
  at_name    VARCHAR2(50),
  birth_year NUMBER(4),
  death_year NUMBER(4),
  m_name     VARCHAR2(50),
  FOREIGN KEY (m_name) REFERENCES Movement(m_name) 
);

CREATE TABLE Artwork1 (
  year_created NUMBER(4),
  location     VARCHAR2(20),
  p_name       VARCHAR2(20),
  PRIMARY KEY (year_created, location),
  FOREIGN KEY (p_name) REFERENCES Period(p_name) 
);

CREATE TABLE Artwork2 (
  artist_id    INTEGER,
  aw_name      VARCHAR2(100),
  medium       VARCHAR2(100),
  artwork_id   INTEGER PRIMARY KEY,
  owner_id     INTEGER,
  t_name       VARCHAR2(20),
  m_name       VARCHAR2(40),
  year_created NUMBER(4),
  location     VARCHAR2(20),
  FOREIGN KEY (artist_id) REFERENCES Artist(artist_id),
  FOREIGN KEY (owner_id) REFERENCES Owner2(owner_id),
  FOREIGN KEY (t_name)   REFERENCES Theme(t_name),
  FOREIGN KEY (m_name)   REFERENCES Movement(m_name)
);

CREATE TABLE Painting (
  artwork_id INTEGER PRIMARY KEY,
  support    VARCHAR2(20)
);

CREATE TABLE Sculpture (
  artwork_id  INTEGER PRIMARY KEY,
  dimensions  VARCHAR2(20), -- e.g. '120 x 80 x 50 cm'
  weight      DECIMAL,      -- kilograms
  technique   VARCHAR2(20)
);

CREATE TABLE Photograph (
  artwork_id INTEGER PRIMARY KEY,
  color      VARCHAR2(20),
  process    VARCHAR2(20)
);

CREATE TABLE Exhibition (
  exhibition_id INTEGER PRIMARY KEY,
  e_name        VARCHAR2(50),
  start_date    DATE,
  duration      VARCHAR2(20)
);

CREATE TABLE Venue (
  venue_id INTEGER PRIMARY KEY,
  v_name   VARCHAR2(50),
  location VARCHAR2(50)
);

CREATE TABLE images (
  artwork_id INTEGER,
  url        VARCHAR2(200),
  image_no   INTEGER,
  PRIMARY KEY (artwork_id, image_no),
  FOREIGN KEY (artwork_id) REFERENCES Artwork2(artwork_id)
);

CREATE TABLE Exhibited_in (
  artwork_id    INTEGER,
  venue_id      INTEGER,
  exhibition_id INTEGER,
  PRIMARY KEY (artwork_id, venue_id, exhibition_id),
  FOREIGN KEY (artwork_id)    REFERENCES Artwork2(artwork_id),
  FOREIGN KEY (venue_id)      REFERENCES Venue(venue_id),
  FOREIGN KEY (exhibition_id) REFERENCES Exhibition(exhibition_id)
);

------------------------------------------------------------
-- INSERT DATA: Period
------------------------------------------------------------

INSERT INTO Period VALUES ('Renaissance',   '1400-1600',     'Italy');
INSERT INTO Period VALUES ('Baroque',       '1600-1750',     'France');
INSERT INTO Period VALUES ('Romanticism',   '1800-1850',     'Germany');
INSERT INTO Period VALUES ('Impressionism', '1860-1890',     'France');
INSERT INTO Period VALUES ('Cubism',        '1907-1915',     'France');
INSERT INTO Period VALUES ('Surrealism',    '1920-1940',     'Spain');
INSERT INTO Period VALUES ('Modernism',     '1900-1950',     'USA');
INSERT INTO Period VALUES ('Postmodernism', '1950-2000',     'USA');
INSERT INTO Period VALUES ('Contemporary',  '2000-present',  'Global');
INSERT INTO Period VALUES ('Neoclassicism', '1750-1820',     'Italy');

------------------------------------------------------------
-- Movement
------------------------------------------------------------

INSERT INTO Movement VALUES ('High Renaissance',      'Renaissance');
INSERT INTO Movement VALUES ('Early Baroque',         'Baroque');
INSERT INTO Movement VALUES ('German Romanticism',    'Romanticism');
INSERT INTO Movement VALUES ('French Impressionism',  'Impressionism');
INSERT INTO Movement VALUES ('Analytical Cubism',     'Cubism');
INSERT INTO Movement VALUES ('Dream Surrealism',      'Surrealism');
INSERT INTO Movement VALUES ('Abstract Expressionism','Modernism');
INSERT INTO Movement VALUES ('Pop Art',               'Postmodernism');
INSERT INTO Movement VALUES ('Conceptual Art',        'Contemporary');
INSERT INTO Movement VALUES ('Neoclassical Revival',  'Neoclassicism');

------------------------------------------------------------
-- Theme
------------------------------------------------------------

INSERT INTO Theme VALUES ('Nature',     'Depictions of landscapes and natural scenes',  'landscape');
INSERT INTO Theme VALUES ('Portrait',   'Focus on individual people',                   'face');
INSERT INTO Theme VALUES ('Mythology',  'Stories from ancient myths',                   'god');
INSERT INTO Theme VALUES ('Religion',   'Sacred and divine subjects',                   'holy');
INSERT INTO Theme VALUES ('War',        'Conflict and heroism',                         'battle');
INSERT INTO Theme VALUES ('Dreams',     'Surreal or subconscious imagery',              'dream');
INSERT INTO Theme VALUES ('City Life',  'Urban settings and culture',                   'city');
INSERT INTO Theme VALUES ('Abstraction','Non-representational form',                    'shape');
INSERT INTO Theme VALUES ('Emotion',    'Human feeling and psychology',                 'heart');
INSERT INTO Theme VALUES ('Technology', 'Machines and digital aesthetics',              'tech');

------------------------------------------------------------
-- Owner1 / Owner2
------------------------------------------------------------

INSERT INTO Owner1 VALUES ('Louvre Museum',            'Museum');
INSERT INTO Owner1 VALUES ('Tate Modern',              'Museum');
INSERT INTO Owner1 VALUES ('MoMA',                     'Museum');
INSERT INTO Owner1 VALUES ('National Gallery',         'Museum');
INSERT INTO Owner1 VALUES ('Uffizi Gallery',           'Gallery');
INSERT INTO Owner1 VALUES ('Metropolitan Museum',      'Museum');
INSERT INTO Owner1 VALUES ('Private Collector A',      'Private Collector');
INSERT INTO Owner1 VALUES ('Private Collector B',      'Private Collector');
INSERT INTO Owner1 VALUES ('Art Institute of Chicago', 'Museum');
INSERT INTO Owner1 VALUES ('Saatchi Gallery',          'Gallery');

INSERT INTO Owner2 VALUES (1,  'Louvre Museum');
INSERT INTO Owner2 VALUES (2,  'Tate Modern');
INSERT INTO Owner2 VALUES (3,  'MoMA');
INSERT INTO Owner2 VALUES (4,  'National Gallery');
INSERT INTO Owner2 VALUES (5,  'Uffizi Gallery');
INSERT INTO Owner2 VALUES (6,  'Metropolitan Museum');
INSERT INTO Owner2 VALUES (7,  'Private Collector A');
INSERT INTO Owner2 VALUES (8,  'Private Collector B');
INSERT INTO Owner2 VALUES (9,  'Art Institute of Chicago');
INSERT INTO Owner2 VALUES (10, 'Saatchi Gallery');

------------------------------------------------------------
-- Artist
------------------------------------------------------------

INSERT INTO Artist VALUES (1,  'Leonardo da Vinci',      1452, 1519, 'High Renaissance');
INSERT INTO Artist VALUES (2,  'Caravaggio',             1571, 1610, 'Early Baroque');
INSERT INTO Artist VALUES (3,  'Caspar David Friedrich', 1774, 1840, 'German Romanticism');
INSERT INTO Artist VALUES (4,  'Claude Monet',           1840, 1926, 'French Impressionism');
INSERT INTO Artist VALUES (5,  'Pablo Picasso',          1881, 1973, 'Analytical Cubism');
INSERT INTO Artist VALUES (6,  'Salvador Dali',          1904, 1989, 'Dream Surrealism');
INSERT INTO Artist VALUES (7,  'Jackson Pollock',        1912, 1956, 'Abstract Expressionism');
INSERT INTO Artist VALUES (8,  'Andy Warhol',            1928, 1987, 'Pop Art');
INSERT INTO Artist VALUES (9,  'Yayoi Kusama',           1929, NULL, 'Conceptual Art');
INSERT INTO Artist VALUES (10, 'Antonio Canova',         1757, 1822, 'Neoclassical Revival');

------------------------------------------------------------
-- Artwork1
------------------------------------------------------------

INSERT INTO Artwork1 VALUES (1503, 'Florence', 'Renaissance');
INSERT INTO Artwork1 VALUES (1601, 'Rome',     'Baroque');
INSERT INTO Artwork1 VALUES (1818, 'Dresden',  'Romanticism');
INSERT INTO Artwork1 VALUES (1872, 'Paris',    'Impressionism');
INSERT INTO Artwork1 VALUES (1907, 'Paris',    'Cubism');
INSERT INTO Artwork1 VALUES (1931, 'Barcelona','Surrealism');
INSERT INTO Artwork1 VALUES (1948, 'New York', 'Modernism');
INSERT INTO Artwork1 VALUES (1962, 'New York', 'Postmodernism');
INSERT INTO Artwork1 VALUES (2010, 'Tokyo',    'Contemporary');
INSERT INTO Artwork1 VALUES (1780, 'Venice',   'Neoclassicism');
INSERT INTO Artwork1 (year_created, location, p_name)
VALUES (1510, 'Florence', 'Renaissance');

INSERT INTO Artwork1 (year_created, location, p_name) VALUES (1932, 'Barcelona', 'Surrealism');
INSERT INTO Artwork1 (year_created, location, p_name) VALUES (1933, 'Barcelona', 'Surrealism');
INSERT INTO Artwork1 (year_created, location, p_name) VALUES (1934, 'Barcelona', 'Surrealism');
INSERT INTO Artwork1 (year_created, location, p_name) VALUES (1935, 'Barcelona', 'Surrealism');
INSERT INTO Artwork1 (year_created, location, p_name) VALUES (1936, 'Barcelona', 'Surrealism');
INSERT INTO Artwork1 (year_created, location, p_name) VALUES (1937, 'Barcelona', 'Surrealism');
INSERT INTO Artwork1 (year_created, location, p_name) VALUES (1938, 'Barcelona', 'Surrealism');
INSERT INTO Artwork1 (year_created, location, p_name) VALUES (1939, 'Barcelona', 'Surrealism');
INSERT INTO Artwork1 (year_created, location, p_name) VALUES (1940, 'Barcelona', 'Surrealism');
INSERT INTO Artwork1 (year_created, location, p_name) VALUES (1941, 'Barcelona', 'Surrealism');


------------------------------------------------------------
-- Artwork2
------------------------------------------------------------

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(1,  'Mona Lisa',                     'Oil Painting',         1,  1,  'Portrait',   'High Renaissance',   1503, 'Florence');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(2,  'The Calling of St Matthew',     'Oil on Canvas',        2,  2,  'Religion',   'Early Baroque',      1601, 'Rome');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(3,  'Wanderer above the Sea of Fog', 'Oil Painting',         3,  3,  'Nature',     'German Romanticism', 1818, 'Dresden');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(4,  'Impression, Sunrise',           'Oil Painting',         4,  4,  'City Life',  'French Impressionism', 1872, 'Paris');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(5,  'Les Demoiselles dAvignon',     'Oil on Canvas',        5,  5,  'Abstraction','Analytical Cubism',  1907, 'Paris');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6,  'The Persistence of Memory',     'Oil on Canvas',        6,  6,  'Dreams',     'Dream Surrealism',   1931, 'Barcelona');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(7,  'No. 5, 1948',                   'Enamel on fiberboard', 7,  7,  'Emotion',    'Abstract Expressionism', 1948, 'New York');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(8,  'Marilyn Diptych',               'Silkscreen',           8,  8,  'Technology', 'Pop Art',            1962, 'New York');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(9,  'Infinity Mirror Room',          'Installation',         9,  9,  'Dreams',     'Conceptual Art',     2010, 'Tokyo');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(10, 'Psyche Revived by Cupids Kiss','Marble',              10, 10, 'Mythology',  'Neoclassical Revival', 1780, 'Venice');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(1,  'Mona Lisa Copy', 'Oil Painting', 21, 1,
 'Portrait',          'High Renaissance',
 1510, 'Florence');

 INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6, 'Dream Series I',   'Oil on Canvas', 11, 1,  'Dreams', 'Dream Surrealism', 1932, 'Barcelona');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6, 'Dream Series II',  'Oil on Canvas', 12, 2,  'Dreams', 'Dream Surrealism', 1933, 'Barcelona');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6, 'Dream Series III', 'Oil on Canvas', 13, 3,  'Dreams', 'Dream Surrealism', 1934, 'Barcelona');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6, 'Dream Series IV',  'Oil on Canvas', 14, 4,  'Dreams', 'Dream Surrealism', 1935, 'Barcelona');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6, 'Dream Series V',   'Oil on Canvas', 15, 5,  'Dreams', 'Dream Surrealism', 1936, 'Barcelona');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6, 'Dream Series VI',  'Oil on Canvas', 16, 6,  'Dreams', 'Dream Surrealism', 1937, 'Barcelona');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6, 'Dream Series VII', 'Oil on Canvas', 17, 7,  'Dreams', 'Dream Surrealism', 1938, 'Barcelona');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6, 'Dream Series VIII','Oil on Canvas', 18, 8,  'Dreams', 'Dream Surrealism', 1939, 'Barcelona');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6, 'Dream Series IX',  'Oil on Canvas', 19, 9,  'Dreams', 'Dream Surrealism', 1940, 'Barcelona');

INSERT INTO Artwork2
(artist_id, aw_name, medium, artwork_id, owner_id, t_name, m_name, year_created, location)
VALUES
(6, 'Dream Series X',   'Oil on Canvas', 20, 10, 'Dreams', 'Dream Surrealism', 1941, 'Barcelona');

------------------------------------------------------------
-- Painting
------------------------------------------------------------

INSERT INTO Painting VALUES (1,  'Panel');
INSERT INTO Painting VALUES (2,  'Canvas');
INSERT INTO Painting VALUES (3,  'Canvas');
INSERT INTO Painting VALUES (4,  'Canvas');
INSERT INTO Painting VALUES (5,  'Canvas');
INSERT INTO Painting VALUES (6,  'Canvas');
INSERT INTO Painting VALUES (7,  'Fiberboard');
INSERT INTO Painting VALUES (8,  'Canvas');
INSERT INTO Painting VALUES (9,  'Mixed Media');
INSERT INTO Painting VALUES (10, 'Marble Base');

------------------------------------------------------------
-- Sculpture
------------------------------------------------------------

INSERT INTO Sculpture VALUES (10, '155 x 168 x 101 cm', 160.5, 'Carved Marble');
INSERT INTO Sculpture VALUES (9,  '240 x 240 x 240 cm', 250.0, 'Mixed Media');
INSERT INTO Sculpture VALUES (8,  '210 x 180 x 90 cm', 180.2, 'Bronze Casting');
INSERT INTO Sculpture VALUES (7,  '300 x 250 x 150 cm', 340.5, 'Welded Metal');
INSERT INTO Sculpture VALUES (6,  '50 x 60 x 40 cm',   45.5,  'Bronze');
INSERT INTO Sculpture VALUES (5,  '130 x 100 x 80 cm', 90.4,  'Assemblage');
INSERT INTO Sculpture VALUES (4,  '60 x 80 x 5 cm',    12.7,  'Oil on Canvas Frame');
INSERT INTO Sculpture VALUES (3,  '180 x 120 x 80 cm', 70.8,  'Wood Relief');
INSERT INTO Sculpture VALUES (2,  '70 x 90 x 5 cm',    15.3,  'Oil Surface');
INSERT INTO Sculpture VALUES (1,  '77 x 53 x 3 cm',    9.8,   'Oil Panel');

------------------------------------------------------------
-- Photograph
------------------------------------------------------------

INSERT INTO Photograph VALUES (9,  'Color',          'Digital');
INSERT INTO Photograph VALUES (8,  'Black and White','Film');
INSERT INTO Photograph VALUES (7,  'Color',          'C-Print');
INSERT INTO Photograph VALUES (6,  'Color',          'Gelatin Silver');
INSERT INTO Photograph VALUES (5,  'Black and White','Analog');
INSERT INTO Photograph VALUES (4,  'Color',          'Inkjet');
INSERT INTO Photograph VALUES (3,  'Color',          'Digital');
INSERT INTO Photograph VALUES (2,  'Black and White','Film');
INSERT INTO Photograph VALUES (1,  'Color',          'Digital');
INSERT INTO Photograph VALUES (10, 'Color',          'Digital');

------------------------------------------------------------
-- images
------------------------------------------------------------

INSERT INTO images VALUES
(1, 'https://en.wikipedia.org/wiki/File:Mona_Lisa,_by_Leonardo_da_Vinci,_from_C2RMF_retouched.jpg', 1);
INSERT INTO images VALUES
(1, 'https://cdn.britannica.com/24/189624-050-F3C5BAA9/Mona-Lisa-oil-wood-panel-Leonardo-da.jpg', 2);
INSERT INTO images VALUES
(2, 'https://en.wikipedia.org/wiki/File:Caravaggio_%E2%80%94_The_Calling_of_Saint_Matthew.jpg', 1);
INSERT INTO images VALUES
(3, 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Caspar_David_Friedrich_-_Wanderer_above_the_Sea_of_Fog.jpeg/1280px-Caspar_David_Friedrich_-_Wanderer_above_the_Sea_of_Fog.jpeg', 1);
INSERT INTO images VALUES
(4, 'https://en.wikipedia.org/wiki/File:Monet_-_Impression,_Sunrise.jpg', 1);
INSERT INTO images VALUES
(5, 'https://en.wikipedia.org/wiki/File:Les_Demoiselles_d%27Avignon.jpg', 1);
INSERT INTO images VALUES
(6, 'https://en.wikipedia.org/wiki/File:The_Persistence_of_Memory.jpg', 1);
INSERT INTO images VALUES
(7, 'https://en.wikipedia.org/wiki/File:No._5,_1948.jpg', 1);
INSERT INTO images VALUES
(8, 'https://en.wikipedia.org/wiki/File:Marilyndiptych.jpg', 1);
INSERT INTO images VALUES
(9, 'https://hirshhorn.si.edu/wp-content/uploads/2016/12/Eternity2.jpg', 1);
INSERT INTO images VALUES
(10,'https://en.wikipedia.org/wiki/File:0_Psych%C3%A9_ranim%C3%A9e_par_le_baiser_de_l%27Amour_-_Canova_-_Louvre_1.JPG', 1);

------------------------------------------------------------
-- Exhibition
------------------------------------------------------------

INSERT INTO Exhibition VALUES (1,  'Masterpieces of the Renaissance',   DATE '2024-01-10', '3 months');
INSERT INTO Exhibition VALUES (2,  'Baroque Light and Shadow',          DATE '2024-03-15', '2 months');
INSERT INTO Exhibition VALUES (3,  'Romantic Vision',                   DATE '2024-05-01', '1 month');
INSERT INTO Exhibition VALUES (4,  'Impressionism in Paris',            DATE '2024-06-01', '3 months');
INSERT INTO Exhibition VALUES (5,  'Cubism Revolution',                 DATE '2024-08-15', '2 months');
INSERT INTO Exhibition VALUES (6,  'Surreal Dreams',                    DATE '2024-10-01', '2 months');
INSERT INTO Exhibition VALUES (7,  'Abstract Worlds',                   DATE '2024-12-01', '1 month');
INSERT INTO Exhibition VALUES (8,  'Pop Culture Icons',                 DATE '2025-02-01', '2 months');
INSERT INTO Exhibition VALUES (9,  'Contemporary Installations',        DATE '2025-04-01', '3 months');
INSERT INTO Exhibition VALUES (10, 'Neoclassicism Rediscovered',        DATE '2025-06-01', '2 months');

------------------------------------------------------------
-- Venue
------------------------------------------------------------

INSERT INTO Venue VALUES (1,  'Uffizi Gallery',      'Florence');
INSERT INTO Venue VALUES (2,  'Louvre Museum',       'Paris');
INSERT INTO Venue VALUES (3,  'National Gallery',    'London');
INSERT INTO Venue VALUES (4,  'Tate Modern',         'London');
INSERT INTO Venue VALUES (5,  'MoMA',                'New York');
INSERT INTO Venue VALUES (6,  'Metropolitan Museum', 'New York');
INSERT INTO Venue VALUES (7,  'Reina Sofia',         'Madrid');
INSERT INTO Venue VALUES (8,  'Pompidou Centre',     'Paris');
INSERT INTO Venue VALUES (9,  'Mori Art Museum',     'Tokyo');
INSERT INTO Venue VALUES (10, 'Galleria Borghese',   'Rome');

------------------------------------------------------------
-- Exhibited_in
------------------------------------------------------------

INSERT INTO Exhibited_in VALUES (1,  2,  1);
INSERT INTO Exhibited_in VALUES (2, 10,  2);
INSERT INTO Exhibited_in VALUES (3,  3,  3);
INSERT INTO Exhibited_in VALUES (4,  8,  4);
INSERT INTO Exhibited_in VALUES (5,  5,  5);
INSERT INTO Exhibited_in VALUES (6,  7,  6);
INSERT INTO Exhibited_in VALUES (7,  6,  7);
INSERT INTO Exhibited_in VALUES (8,  4,  8);
INSERT INTO Exhibited_in VALUES (9,  9,  9);
INSERT INTO Exhibited_in VALUES (10, 1, 10);

INSERT INTO Exhibited_in VALUES (11, 1,  1);
INSERT INTO Exhibited_in VALUES (11, 2,  2);
INSERT INTO Exhibited_in VALUES (11, 3,  3);
INSERT INTO Exhibited_in VALUES (11, 4,  4);
INSERT INTO Exhibited_in VALUES (11, 5,  5);
INSERT INTO Exhibited_in VALUES (11, 6,  6);
INSERT INTO Exhibited_in VALUES (11, 7,  7);
INSERT INTO Exhibited_in VALUES (11, 8,  8);
INSERT INTO Exhibited_in VALUES (11, 9,  9);
INSERT INTO Exhibited_in VALUES (11, 10, 10);

CREATE OR REPLACE VIEW ArtworkView AS
SELECT
    a2.artwork_id,
    a2.aw_name,
    a2.artist_id,
    a2.owner_id,
    a2.medium,
    a2.year_created,
    a2.location,
    a1.p_name,
    a2.t_name,
    a2.m_name
FROM Artwork2 a2
JOIN Artwork1 a1
  ON a2.year_created = a1.year_created
  AND a2.location     = a1.location;

CREATE OR REPLACE VIEW Owner AS
SELECT o2.owner_id,
       o2.o_name,
       o1.type
FROM Owner2 o2
JOIN Owner1 o1
  ON o2.o_name = o1.o_name;