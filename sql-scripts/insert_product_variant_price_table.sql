insert into lister_staging.product_variant_price
 (market_id, product_id, squarefoot_id, per_photo, flat_rate, price, service_time, `status`)
SELECT pvp.market_id, p2.id as product_id, pvp.squarefoot_id, 
pvp.per_photo, pvp.flat_rate, pvp.price, 
pvp.service_time, pvp.status
FROM rocketlister_new.product_variant_price as pvp
left join rocketlister_new.product as p on pvp.product_id=p.id
left join lister_staging.product as p2 on p.code=p2.code;