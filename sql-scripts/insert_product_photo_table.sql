insert into lister_staging.product_photos (image_url, product_id)
SELECT pp.image_url, p2.id as product_id FROM rocketlister_new.product_photos as pp
left join rocketlister_new.product as p on pp.product_id=p.id
left join lister_staging.product as p2 on p.code=p2.code;