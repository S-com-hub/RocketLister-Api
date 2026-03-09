ALTER TABLE `product` modify `parent_product_id` int unsigned NULL;
ALTER TABLE `product` modify `button_action` varchar(255) NULL;
ALTER TABLE `package` modify `parent_package_id` int unsigned NULL;
ALTER TABLE `package` modify `web_position` int NULL;
ALTER TABLE `listing` modify `list_price` int NULL; 
