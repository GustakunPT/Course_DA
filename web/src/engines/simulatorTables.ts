/** Semana fictícia da equipa de operações. O painel é um extrato recebido, não a fonte de verdade. */
export const simulatorSql = `
    CREATE TABLE encomendas (
      pedido INTEGER PRIMARY KEY, dia TEXT, canal TEXT, zona TEXT, euros INTEGER
    );
    INSERT INTO encomendas VALUES
      (101,'2026-05-04','App','Norte',60), (102,'2026-05-04','Web','Sul',80),
      (103,'2026-05-04','App','Sul',40), (104,'2026-05-04','Web','Norte',60),
      (105,'2026-05-04','Web','Sul',20), (106,'2026-05-04','App','Norte',30),
      (107,'2026-05-05','Web','Norte',75), (108,'2026-05-05','App','Sul',45),
      (109,'2026-05-05','Web','Sul',50), (110,'2026-05-05','App','Norte',30),
      (111,'2026-05-05','Web','Norte',25), (112,'2026-05-05','App','Sul',55);
    CREATE TABLE pagamentos (evento INTEGER PRIMARY KEY, pedido INTEGER, estado TEXT);
    INSERT INTO pagamentos VALUES
      (1,101,'falhou'), (2,101,'pago'), (3,102,'pago'), (4,103,'falhou'),
      (5,104,'pago'), (6,105,'pago'), (7,106,'pendente'), (8,107,'pago'),
      (9,108,'falhou'), (10,108,'falhou'), (11,109,'pago'), (12,110,'pago'),
      (13,111,'pago'), (14,112,'falhou'), (15,112,'pago');
    CREATE TABLE devolucoes (id INTEGER PRIMARY KEY, pedido INTEGER, euros INTEGER);
    INSERT INTO devolucoes VALUES (1,102,10), (2,102,5), (3,109,50), (4,112,10);
    CREATE TABLE painel (dia TEXT, canal TEXT, liquido INTEGER);
    INSERT INTO painel VALUES ('2026-05-04','App',60), ('2026-05-04','Web',160),
      ('2026-05-05','App',75), ('2026-05-05','Web',100);
    CREATE TABLE visitas (semana INTEGER, origem TEXT, sessoes INTEGER, compras INTEGER);
    INSERT INTO visitas VALUES (18,'Direto',200,20), (18,'Pesquisa',500,25), (18,'Email',100,15),
      (19,'Direto',200,20), (19,'Pesquisa',700,21), (19,'Email',100,15);
`;
