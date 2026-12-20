-- Categorias de itens (ex.: Sashimi, Nigiri, Uramaki) e mais dados de demonstração

CREATE TABLE categorias (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('prato','bebida','sobremesa')),
  nome TEXT NOT NULL,
  icone TEXT NOT NULL DEFAULT '🍽️',
  ordem INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE itens ADD COLUMN categoria_id TEXT REFERENCES categorias(id) ON DELETE SET NULL;

INSERT INTO categorias (id, tipo, nome, icone, ordem) VALUES
  ('c-entradas','prato','Entradas','🥟',1),
  ('c-sashimi','prato','Sashimi','🐟',2),
  ('c-nigiri','prato','Nigiri','🍣',3),
  ('c-uramaki','prato','Uramaki','🍙',4),
  ('c-hossomaki','prato','Hossomaki','🥒',5),
  ('c-temaki','prato','Temaki','🌯',6),
  ('c-hot','prato','Hot rolls','🔥',7),
  ('c-quentes','prato','Pratos quentes','🍜',8),
  ('c-poke','prato','Poke bowls','🥗',9),
  ('c-sem-alcool','bebida','Sem álcool','🧃',1),
  ('c-chas','bebida','Chás','🍵',2),
  ('c-cervejas','bebida','Cervejas','🍺',3),
  ('c-vinhos','bebida','Vinhos e sake','🍶',4),
  ('c-geladas','sobremesa','Geladas','🍨',1),
  ('c-bolos','sobremesa','Bolos e doces','🍰',2);

UPDATE itens SET categoria_id = 'c-sashimi' WHERE id = 'i-sashimi';
UPDATE itens SET categoria_id = 'c-uramaki' WHERE id IN ('i-california','i-spicy');
UPDATE itens SET categoria_id = 'c-hossomaki' WHERE id = 'i-hosso';
UPDATE itens SET categoria_id = 'c-entradas' WHERE id = 'i-gyoza';
UPDATE itens SET categoria_id = 'c-chas' WHERE id = 'i-cha';
UPDATE itens SET categoria_id = 'c-cervejas' WHERE id = 'i-asahi';
UPDATE itens SET categoria_id = 'c-geladas' WHERE id = 'i-mochi';
UPDATE itens SET categoria_id = 'c-bolos' WHERE id = 'i-cheesecake';

INSERT INTO itens (id, tipo, categoria_id, titulo, descricao, preco, destaque, imagem_url) VALUES
  ('i-edamame','prato','c-entradas','Edamame','Feijão de soja cozido com flor de sal',4.5,0,'https://images.unsplash.com/photo-1564093497595-593b96d80180?w=800'),
  ('i-sopa-miso','prato','c-entradas','Sopa Miso','Caldo de miso com tofu, wakame e cebolinho',3.9,0,'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800'),
  ('i-tartaro','prato','c-entradas','Tártaro de Salmão','Salmão picado com abacate, sésamo e ponzu',10.5,1,'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800'),
  ('i-ebi-tempura','prato','c-entradas','Ebi Tempura','4 camarões em tempura com molho tentsuyu',8.9,0,'https://images.unsplash.com/photo-1615361200141-f45040f367be?w=800'),
  ('i-sashimi-atum','prato','c-sashimi','Sashimi de Atum','8 fatias de atum vermelho',14.5,0,'https://images.unsplash.com/photo-1534482421-64566f976cfa?w=800'),
  ('i-sashimi-mix','prato','c-sashimi','Sashimi Misto','15 fatias: salmão, atum e peixe branco',19.9,1,'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800'),
  ('i-nigiri-salmao','prato','c-nigiri','Nigiri de Salmão','4 peças de arroz com salmão',6.9,0,'https://images.unsplash.com/photo-1583623025817-d180a2221d0a?w=800'),
  ('i-nigiri-atum','prato','c-nigiri','Nigiri de Atum','4 peças de arroz com atum',7.9,0,'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=800'),
  ('i-nigiri-ebi','prato','c-nigiri','Nigiri de Camarão','4 peças com camarão cozido',7.5,0,'https://images.unsplash.com/photo-1562802378-063ec186a863?w=800'),
  ('i-dragon','prato','c-uramaki','Dragon Roll','8 peças com camarão tempura e abacate por cima',13.5,1,'https://images.unsplash.com/photo-1559410545-0bdcd187e0a6?w=800'),
  ('i-philadelphia','prato','c-uramaki','Philadelphia Roll','8 peças de salmão, queijo creme e cebolinho',10.9,0,'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800'),
  ('i-veggie-roll','prato','c-uramaki','Veggie Roll','8 peças de manga, pepino, abacate e cenoura',8.5,0,'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800'),
  ('i-hosso-salmao','prato','c-hossomaki','Hossomaki de Salmão','8 peças de arroz, nori e salmão',7.0,0,'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=800'),
  ('i-hosso-abacate','prato','c-hossomaki','Hossomaki de Abacate','8 peças de arroz, nori e abacate',6.5,0,'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800'),
  ('i-temaki-salmao','prato','c-temaki','Temaki de Salmão','Cone de nori com salmão, arroz e cebolinho',7.5,0,'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=800'),
  ('i-temaki-spicy','prato','c-temaki','Temaki Spicy Tuna','Cone com atum picante e pepino',8.0,0,'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=800'),
  ('i-hot-salmao','prato','c-hot','Hot Roll de Salmão','8 peças panadas e fritas, com molho teriyaki',9.5,1,'https://images.unsplash.com/photo-1563612116625-3012372fccce?w=800'),
  ('i-hot-philadelphia','prato','c-hot','Hot Philadelphia','8 peças fritas com salmão e queijo creme',10.0,0,'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800'),
  ('i-ramen','prato','c-quentes','Ramen de Porco','Caldo tonkotsu, chashu, ovo marinado e noodles',13.9,1,'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800'),
  ('i-yakisoba','prato','c-quentes','Yakisoba de Legumes','Noodles salteados com legumes e molho yakisoba',10.5,0,'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800'),
  ('i-teriyaki','prato','c-quentes','Frango Teriyaki','Frango grelhado com arroz e molho teriyaki',11.5,0,'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=800'),
  ('i-poke-salmao','prato','c-poke','Poke de Salmão','Arroz, salmão, abacate, edamame, manga e sésamo',12.9,1,'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800'),
  ('i-poke-tofu','prato','c-poke','Poke de Tofu','Arroz, tofu marinado, abacate, pepino e wakame',11.5,0,'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800'),
  ('i-limonada','bebida','c-sem-alcool','Limonada de Yuzu','Limonada caseira com yuzu, 40cl',4.0,0,'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=800'),
  ('i-agua','bebida','c-sem-alcool','Água Mineral','Água sem gás, 50cl',1.8,0,'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=800'),
  ('i-cha-matcha','bebida','c-chas','Matcha Latte','Matcha com leite de aveia, quente ou frio',4.5,1,'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=800'),
  ('i-kirin','bebida','c-cervejas','Cerveja Kirin','Cerveja japonesa, 33cl',4.0,0,'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=800'),
  ('i-sake','bebida','c-vinhos','Sake Junmai','Copo de sake servido frio ou quente, 10cl',6.5,0,'https://images.unsplash.com/photo-1567696911980-2eed69a46042?w=800'),
  ('i-vinho-verde','bebida','c-vinhos','Vinho Verde Alvarinho','Garrafa 75cl, fresco e frutado',18.0,0,'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800'),
  ('i-gelado-sesamo','sobremesa','c-geladas','Gelado de Sésamo Preto','2 bolas de gelado artesanal',4.5,0,'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800'),
  ('i-dorayaki','sobremesa','c-bolos','Dorayaki','Panquecas japonesas recheadas com feijão doce',4.9,0,'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800'),
  ('i-tempura-banana','sobremesa','c-bolos','Banana Tempura','Banana em tempura com mel e gelado de baunilha',5.5,0,'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800');

INSERT INTO itens_tags (item_id, tag_id) VALUES
  ('i-edamame','t-vegan'),('i-edamame','t-veg'),('i-edamame','t-gluten'),
  ('i-sopa-miso','t-veg'),
  ('i-tartaro','t-cru'),
  ('i-ebi-tempura','t-marisco'),
  ('i-sashimi-atum','t-cru'),('i-sashimi-atum','t-gluten'),
  ('i-sashimi-mix','t-cru'),('i-sashimi-mix','t-gluten'),
  ('i-nigiri-salmao','t-cru'),
  ('i-nigiri-atum','t-cru'),
  ('i-nigiri-ebi','t-marisco'),
  ('i-dragon','t-marisco'),
  ('i-philadelphia','t-cru'),
  ('i-veggie-roll','t-veg'),('i-veggie-roll','t-vegan'),
  ('i-hosso-salmao','t-cru'),
  ('i-hosso-abacate','t-veg'),('i-hosso-abacate','t-vegan'),
  ('i-temaki-salmao','t-cru'),
  ('i-temaki-spicy','t-cru'),('i-temaki-spicy','t-picante'),
  ('i-ramen','t-picante'),
  ('i-yakisoba','t-veg'),('i-yakisoba','t-vegan'),
  ('i-poke-salmao','t-cru'),('i-poke-salmao','t-gluten'),
  ('i-poke-tofu','t-veg'),('i-poke-tofu','t-vegan'),
  ('i-limonada','t-vegan'),('i-agua','t-vegan'),
  ('i-cha-matcha','t-vegan'),('i-sake','t-gluten'),('i-vinho-verde','t-gluten'),
  ('i-gelado-sesamo','t-veg'),('i-dorayaki','t-veg'),('i-tempura-banana','t-veg');
