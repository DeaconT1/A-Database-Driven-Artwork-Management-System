## Project Description

This project is a web-based database application designed to manage and explore data related to artworks and the art world. It is built on an Oracle relational database and demonstrates both fundamental and advanced database concepts through a practical application.

### Main Contents
- Artworks, artists, periods, movements, and themes  
- Exhibitions, venues, and artwork exhibition records  
- Images and different artwork types (painting, sculpture, photograph)  

### Core Features
- **Insertion**: Add new artworks with related metadata such as artist, period, theme, and movement  
- **Deletion**: Remove artworks while maintaining referential integrity across related tables  
- **Update**: Update non-primary key attributes of artworks, including attributes that reference other relations  
- **Selection**: Query periods based on year and location conditions  
- **Projection**: Select and display specific attributes from the Photograph relation  
- **Join**: Combine information from multiple relations (e.g., Artwork and Artist) based on meaningful conditions  
- **Aggregation & GROUP BY**: Group artworks by theme and count the number of artworks per group  
- **Nested Aggregation**: Find periods whose artwork counts are above the global average  
- **Division**: Identify artworks that have been exhibited in all venues  

### Technical Highlights
- Oracle database with normalized schema and foreign key constraints  
- Clear separation between frontend, controller (routing), and service (database logic) layers  
- Use of parameterized SQL queries to prevent SQL injection  
- Dynamic frontend interaction using JavaScript and REST-style APIs  
