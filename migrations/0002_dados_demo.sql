-- Dados de demonstração (podem ser alterados ou apagados no backoffice)
INSERT INTO tags (id, nome, icone, cor) VALUES
  ('t-veg','Vegetariano','🌱','#16a34a'),
  ('t-vegan','Vegan','🥑','#65a30d'),
  ('t-gluten','Sem glúten','🌾','#d97706'),
  ('t-marisco','Contém marisco','🦐','#e11d48'),
  ('t-picante','Picante','🌶️','#dc2626'),
  ('t-cru','Peixe cru','🐟','#0284c7');

UPDATE restaurante SET nome='Sakura Sushi', slogan='Sushi fresco, todos os dias',
  morada='Rua das Flores 12, 1200-195 Lisboa', telefone='+351 210 000 000',
  email='ola@sakurasushi.pt', horario='Ter a Dom · 12h–15h e 19h–23h', instagram='@sakurasushi'
WHERE id = 1;

INSERT INTO itens (id, tipo, titulo, descricao, preco, destaque, imagem_url) VALUES
  ('i-sashimi','prato','Sashimi de Salmão','8 fatias de salmão fresco do Atlântico',12.5,1,'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800'),
  ('i-california','prato','Uramaki Califórnia','8 peças com delícias do mar, pepino e abacate',9.9,0,'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=800'),
  ('i-hosso','prato','Hossomaki de Pepino','8 peças de arroz, nori e pepino',6.5,0,'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800'),
  ('i-gyoza','prato','Gyoza de Legumes','5 unidades grelhadas com molho ponzu',7.0,0,'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800'),
  ('i-spicy','prato','Spicy Tuna Roll','8 peças de atum com maionese picante',11.0,1,'https://images.unsplash.com/photo-1553621042-f6e147245754?w=800'),
  ('i-cha','bebida','Chá Verde Gelado','Chá matcha com limão, 33cl',3.5,0,'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800'),
  ('i-asahi','bebida','Cerveja Asahi','Cerveja japonesa, 33cl',4.0,0,'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=800'),
  ('i-mochi','sobremesa','Mochi de Manga','2 unidades de mochi gelado',5.0,0,'https://images.unsplash.com/photo-1631206753348-db44968fd440?w=800'),
  ('i-cheesecake','sobremesa','Cheesecake de Matcha','Fatia com coulis de frutos vermelhos',5.5,1,'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800');

INSERT INTO itens_tags (item_id, tag_id) VALUES
  ('i-sashimi','t-gluten'),('i-sashimi','t-cru'),
  ('i-california','t-marisco'),
  ('i-hosso','t-veg'),('i-hosso','t-vegan'),
  ('i-gyoza','t-veg'),('i-gyoza','t-vegan'),
  ('i-spicy','t-picante'),('i-spicy','t-cru'),
  ('i-cha','t-vegan'),('i-cha','t-gluten'),
  ('i-mochi','t-veg'),('i-mochi','t-gluten'),
  ('i-cheesecake','t-veg');

INSERT INTO ementas (id, nome, descricao, preco) VALUES
  ('e-almoco','Menu Almoço','Prato + bebida + sobremesa, de terça a sexta',14.9);
INSERT INTO ementas_itens (ementa_id, item_id, ordem) VALUES
  ('e-almoco','i-california',1),('e-almoco','i-cha',2),('e-almoco','i-mochi',3);

INSERT INTO promocoes (id, titulo, descricao, preco_original, preco_promocional, data_inicio, data_fim, imagem_url) VALUES
  ('p-combo','Combo Sakura 2 pessoas','32 peças variadas + 2 bebidas',39.9,29.9,date('now'),date('now','+30 days'),'https://images.unsplash.com/photo-1563612116625-3012372fccce?w=800');

INSERT INTO novidades (id, titulo, conteudo, imagem_url) VALUES
  ('n-inverno','Nova carta de inverno','Chegaram os novos rolls quentes com tempura e molho teriyaki. Vem provar!','https://images.unsplash.com/photo-1562802378-063ec186a863?w=800');
