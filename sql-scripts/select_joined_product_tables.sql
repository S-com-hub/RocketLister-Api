SELECT *  FROM rocketlister_new.product as p
LEFT JOIN rocketlister_new.product_market_pricing as pmp on p.id = pmp.product_id
LEFT JOIN rocketlister_new.product_photos as pp on p.id = pp.product_id
LEFT JOIN rocketlister_new.product_variant_price as pvp on p.id = pvp.product_id
LEFT join rocketlister_new.product_variant_has_discount as pvhd on pvp.id = pvhd.product_variant_id
LEFT join rocketlister_new.product_videos as pv on p.id = pv.product_id;