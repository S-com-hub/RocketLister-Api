ALTER TABLE `lister_staging`.`product` 
ADD INDEX `fk_product_addon_type_idx` (`addon_type_id` ASC) VISIBLE,
ADD INDEX `fk_product_company_id_idx` (`company_id` ASC) VISIBLE;
;
ALTER TABLE `lister_staging`.`product` 
ADD CONSTRAINT `fk_product_addon_type`
  FOREIGN KEY (`addon_type_id`)
  REFERENCES `lister_staging`.`product_addon_type` (`id`)
  ON DELETE NO ACTION
  ON UPDATE NO ACTION,
ADD CONSTRAINT `fk_product_company_id`
  FOREIGN KEY (`company_id`)
  REFERENCES `lister_staging`.`company` (`id`)
  ON DELETE RESTRICT
  ON UPDATE RESTRICT;
