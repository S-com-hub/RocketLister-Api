DROP FOREIGN KEY `FK_f7eab9c255aeabab169ccf63e28`;
ALTER TABLE `lister_staging`.`product_variant_price` 
CHANGE COLUMN `market_id` `market_id` INT UNSIGNED NULL ,
CHANGE COLUMN `squarefoot_id` `squarefoot_id` INT NULL ,
CHANGE COLUMN `per_photo` `per_photo` INT NULL ,
CHANGE COLUMN `flat_rate` `flat_rate` INT NULL ,
CHANGE COLUMN `price` `price` INT NULL ,
CHANGE COLUMN `service_time` `service_time` INT NULL ,
CHANGE COLUMN `status` `status` INT NULL ;
ALTER TABLE `lister_staging`.`product_variant_price` 
ADD CONSTRAINT `FK_55783c772d35e98d796ee2f67be`
  FOREIGN KEY (`squarefoot_id`)
  REFERENCES `lister_staging`.`squarefoot_new` (`id`),
ADD CONSTRAINT `FK_f7eab9c255aeabab169ccf63e28`
  FOREIGN KEY (`market_id`)
  REFERENCES `lister_staging`.`markets` (`id`);
