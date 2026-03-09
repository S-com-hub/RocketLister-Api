import { Package } from "../entities/package.entity";

export class PackageUtils {
  public calculateDiscountPrice(
    packageModified: Package,
    discountCode: any
  ): any {
    let discountTotalCode: number = 0;
    let discountTotalPackage: number = 0;
    let serviceTime = 0;
    const { package_has_product } = packageModified;

    package_has_product.map((pack_has_prod, index) => {
      const productSelected: any = pack_has_prod.products;
      const productVariant = productSelected.product_variant_price;
      if (productVariant) {
        return productVariant.map((productVari, index) => {
          let initialPriceService: any = 0;
          let initialPricePackage: any = 0;
          let discountPriceCode = 0;

          const packageProductVariant = productVari.package_has_product_variant;

          if (packageProductVariant) {
            packageProductVariant.map((packageProductVari) => {
              if (
                packageProductVari.package_id === packageModified.id &&
                packageProductVari.price
              ) {
                discountPriceCode = 0;
                initialPricePackage = packageProductVari.price;

                discountPriceCode = checkDiscountPrice(
                  packageProductVari,
                  discountCode
                );

              }
            });
          }

          initialPriceService = productVari.price;

          const discountCalculatedCode =
            parseInt(initialPricePackage) - discountPriceCode;

          const discountCalculatedPackage =
            parseInt(initialPriceService) - parseInt(initialPricePackage);

          if (
            discountCalculatedCode &&
            discountCalculatedCode != parseInt(initialPricePackage)
          ) {
            discountTotalCode += discountCalculatedCode;
          }

          if (
            discountCalculatedPackage &&
            discountCalculatedPackage != parseInt(initialPriceService)
          ) {
            discountTotalPackage += discountCalculatedPackage;
          }

          if (productVari.service_time) {
            serviceTime += parseInt(productVari.service_time);
          }
        });
      }
    });

    return {
      discountTotalCode: discountTotalCode,
      discountTotalPackage: discountTotalPackage,
      serviceTime,
    };
  }
}

const checkDiscountPrice = (packageProductVariant: any, discountCode: any) => {
  const packageProductDiscount =
    packageProductVariant.package_product_variant_discount;
  let discountPrice = 0;
  if (packageProductDiscount && packageProductDiscount.length > 0) {
    const discountCodeExists = packageProductDiscount.find(
      (discount) => discount.discount_id == discountCode.id
    );

    if (discountCodeExists) {
      discountPrice = discountCodeExists.price;
    }
  }

  return discountPrice;
};
