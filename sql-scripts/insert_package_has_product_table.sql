insert into lister_staging.package_has_product
(package_id, product_id, cardinality)
SELECT pk2.id, p2.id, php.cardinality 
FROM rocketlister_new.package_has_product as php
left join rocketlister_new.package as pk on php.package_id=pk.id
left join lister_staging.package as pk2 on pk.code=pk2.code
left join rocketlister_new.product as p on php.product_id=p.id
left join lister_staging.product as p2 on p.code=p2.code;