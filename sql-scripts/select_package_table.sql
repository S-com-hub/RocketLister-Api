SELECT p.code, p.name, p.company_id, pt.name as category_name FROM package as p
LEFT JOIN package_type as pt on p.category_id = pt.id;