insert into lister_staging.product_videos (url, discription, thumbnail_url, duration, product_id)
SELECT pp.url, pp.discription, pp.thumbnail_url, pp.duration, p2.id as product_id FROM rocketlister_new.product_videos as pp
left join rocketlister_new.product as p on pp.product_id=p.id
left join lister_staging.product as p2 on p.code=p2.code;
