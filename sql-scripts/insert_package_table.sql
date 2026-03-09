insert into lister_staging.package (code, name, company_id, web_position, category_id)
SELECT p.code, p.name, p.company_id, p.web_position, pt.id as category_id FROM rocketlister_new.package as p 
left join rocketlister_new.package_type as pt 
on p.category_id=pt.id;