insert into lister_staging.product (
code, name, description, is_addon, nice_name, addon_type_id, 
is_featured, view_type, button_action, company_id, distance_charge, 
is_wordpress_visible)
SELECT 
code, name, description, is_addon, nice_name, addon_type_id, 
is_featured, view_type, button_action, company_id, distance_charge, 
is_wordpress_visible FROM rocketlister_new.product;