-- SQLite | Store replenishment review | Independent synthetic example
-- Run with sqlite3 :memory: < replenishment.sql
-- Decision time: start of day 8. Inbound units arrive before demand on their due day.
CREATE TEMP TABLE stock (
  store TEXT, sku TEXT, available INTEGER CHECK(available>=0),
  lead_days INTEGER, buffer_days INTEGER, case_pack INTEGER,
  PRIMARY KEY(store,sku)
);
INSERT INTO stock VALUES
('East','Runner',7,3,1,6), ('West','Runner',13,3,1,6),
('East','Shell',6,2,1,4), ('West','Shell',4,2,1,4),
('East','Cap',0,2,1,5), ('West','Cap',12,2,1,5);

CREATE TEMP TABLE daily(store TEXT,sku TEXT,day INTEGER,sold INTEGER,in_stock INTEGER,
  PRIMARY KEY(store,sku,day));
WITH RECURSIVE days(d) AS (VALUES(1) UNION ALL SELECT d+1 FROM days WHERE d<7)
INSERT INTO daily
SELECT store,sku,d,
  CASE WHEN sku='Cap' THEN 0 WHEN sku='Runner' AND d<3 THEN 0
       WHEN sku='Runner' THEN 5 ELSE 2 END,
  CASE WHEN sku='Cap' AND store='East' THEN 0
       WHEN sku='Runner' AND d<3 THEN 0 ELSE 1 END
FROM stock CROSS JOIN days;
CREATE TEMP TABLE inbound(store TEXT,sku TEXT,due_day INTEGER,qty INTEGER);
INSERT INTO inbound VALUES ('East','Runner',11,24),('West','Runner',9,7),
 ('West','Shell',8,1),('West','Shell',9,1);

-- Separate demand and inbound aggregates to prevent join multiplication.
CREATE TEMP VIEW review AS
WITH demand AS (
 SELECT store,sku,COUNT(*) AS days_seen,SUM(in_stock) AS exposed,
        AVG(CASE WHEN in_stock=1 THEN sold END) AS pace
 FROM daily GROUP BY store,sku
), horizon AS (
 SELECT 1 AS d UNION ALL SELECT d+1 FROM horizon
 WHERE d<(SELECT MAX(lead_days+buffer_days) FROM stock)
), balance AS (
 SELECT s.*,days_seen,exposed,pace,h.d,
   available+COALESCE((SELECT SUM(qty) FROM inbound i WHERE i.store=s.store
    AND i.sku=s.sku AND i.due_day BETWEEN 8 AND 7+h.d),0)-pace*h.d AS remaining
 FROM stock s LEFT JOIN demand USING(store,sku)
 CROSS JOIN horizon h WHERE h.d<=lead_days+buffer_days
), gaps AS (
 SELECT store,sku,pace,exposed,days_seen,case_pack,
   MIN(CASE WHEN remaining<0 THEN d END) AS first_gap_day,
   MAX(CASE WHEN d<=lead_days THEN MAX(0,-remaining) ELSE 0 END) AS urgent,
   MAX(0,-MIN(remaining)) AS total_gap
 FROM balance GROUP BY store,sku,pace,exposed,days_seen,case_pack
)
SELECT store,sku,exposed,pace,first_gap_day,
 CASE WHEN COALESCE(days_seen,0)<>7 OR exposed<3 THEN 'Review data'
      WHEN urgent>0 THEN 'Expedite' WHEN total_gap>0 THEN 'Replenish'
      ELSE 'Covered' END AS action,
 CASE WHEN days_seen=7 AND exposed>=3 THEN CAST((CAST(total_gap AS INTEGER)
      +(total_gap>CAST(total_gap AS INTEGER))+case_pack-1)/case_pack AS INTEGER)*case_pack END AS units
FROM gaps;
SELECT * FROM review ORDER BY first_gap_day IS NULL,first_gap_day,store,sku;
