INSERT INTO mediums (name)
VALUES
    ('Масло'),
    ('Акварель'),
    ('Акрил'),
    ('Пастель'),
    ('Темпера'),
    ('Карандаш'),
    ('Маркеры'),
    ('Графит'),
    ('Тушь'),
    ('Гуашь'),
    ('Чернила'),
    ('Цифровая живопись'),
    ('Смешанная техника');

INSERT INTO surfaces (name)
VALUES
    ('Холст'),
    ('Бумага'),
    ('Дерево'),
    ('Картон'),
    ('Металл'),
    ('Стекло'),
    ('Пластик'),
    ('Керамика'),
    ('Ткань'),
    ('Кожа'),
    ('Камень'),
    ('Цифровая поверхность');

INSERT INTO statuses (name)
VALUES
    ('В мастерской'),
    ('На выставке'),
    ('Забронирована'),
    ('Продана'),
    ('Архив');

INSERT INTO genres (name)
VALUES
    ('portrait'),
    ('landscape'),
    ('still-life'),
    ('abstract'),
    ('nude');

INSERT INTO owners (country, owner_type)
VALUES
    ('Россия', 'Частная коллекция'),
    ('США', 'Частная коллекция'),
    ('Германия', 'Частная коллекция'),
    ('Франция', 'Частная коллекция'),
    ('Италия', 'Частная коллекция'),
    ('Великобритания', 'Частная коллекция'),
    ('Канада', 'Частная коллекция'),
    ('Япония', 'Частная коллекция'),
    ('Аргентина', 'Частная коллекция'),
    ('Швейцария', 'Частная коллекция');

WITH ordered AS (
    SELECT
        id,
        ROW_NUMBER() OVER (
            ORDER BY creation_year DESC NULLS LAST, id DESC
        ) AS position
    FROM paintings
    WHERE is_featured = TRUE
)
UPDATE paintings p
SET featured_order = ordered.position
FROM ordered
WHERE p.id = ordered.id;