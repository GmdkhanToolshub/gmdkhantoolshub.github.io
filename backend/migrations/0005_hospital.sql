-- GM Hospital Intelligence: Excel export is Premium; the server checks this before building any file.
INSERT OR IGNORE INTO features(id,name,path,tier,enforcement,sort,updated_at) VALUES('hospital-export','Hospital Excel reports','/hospital-management/','premium','server',60,'2026-12-10T00:00:00.000Z');
