CREATE TABLE IF NOT EXISTS recipes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    ingredients TEXT[] NOT NULL,
    instructions TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS recipes_ingredients_idx ON recipes USING GIN (ingredients);

INSERT INTO recipes (title, ingredients, instructions) VALUES
    ('Naleśniki', ARRAY['mąka', 'mleko', 'jajka', 'sól'],
     'Zmiksować składniki na gładkie ciasto, odstawić na 15 minut i smażyć cienkie placki na rozgrzanej patelni.'),
    ('Jajecznica ze szczypiorkiem', ARRAY['jajka', 'masło', 'szczypiorek', 'sól'],
     'Roztopić masło, wbić jajka, mieszać na małym ogniu do ścięcia i posypać szczypiorkiem.'),
    ('Zupa pomidorowa', ARRAY['bulion', 'przecier pomidorowy', 'śmietana', 'ryż'],
     'Zagotować bulion z przecierem, zahartować śmietanę i podawać z ugotowanym ryżem.');
