insert into lister_staging.package_has_product_variant
(product_variant_id, package_id, price)
SELECT pvp2.id as pvp2_id, pk2.id as pk2_id, phpv.price
FROM rocketlister_new.package_has_product_variant as phpv
left join rocketlister_new.package as pk on phpv.package_id=pk.id
left join lister_staging.package as pk2 on pk.name=pk2.name
left join rocketlister_new.product_variant_price as pvp on phpv.product_variant_id=pvp.id
left join rocketlister_new.product as p on pvp.product_id=p.id
left join lister_staging.product as p2 on p2.name=p.name
left join lister_staging.product_variant_price as pvp2 on pvp2.product_id=p2.id
where pvp2.product_id=p2.id and pvp2.squarefoot_id=pvp.squarefoot_id and pvp2.market_id=pvp.market_id
;
