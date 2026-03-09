import { EqualPriceInstallation } from "../constant/order.const";
import { ProductCodes } from "../enums/products-code.enum";

export class TotalCalUtils {
  constructor() {}

  public calculatePackageTotal(
    packageVariantList: any,
    validateDiscount: any,
    package_order_items:any
  ): any {
    try {
      let packageTotal: number = 0;
      let serviceTimePackageTotal = 0;
      let discountPackageTotal=0;
      let packageProductList = [];
      packageVariantList.map((packageVariant, index) => {
        let packageProduct :{
            productId?: number,
            packageId?: number,
            price?: number,
            name?:string,
            code?: string,
            serviceTime?: number,
            distanceCharge?:number,
            packageInclude?:boolean,
            description?:string,
            meta?:object,
            initialPrice?:number
        }={};

        let initialPricePackage = packageVariant?.price;
        let discountProductPrice: any = 0;
        if (packageVariant) {
          packageProduct = {
            productId: packageVariant?.product_variant_price?.product_id,
            packageId: packageVariant?.package_id,
            price: 0,
            name:packageVariant?.product_variant_price?.product.name,
            code: packageVariant?.product_variant_price?.product.code,
            serviceTime:0,
            distanceCharge:0,
            packageInclude:true,
            description:packageVariant?.product_variant_price?.product.name,
            meta:{},
            initialPrice:packageVariant?.price
          };
          serviceTimePackageTotal +=
            packageVariant?.product_variant_price?.service_time;

          const discountPackages =
            packageVariant?.package_product_variant_discount;



          if(package_order_items&& package_order_items.length>0){

            const packageInclude = package_order_items.find(
              (packageProduct) =>
                packageProduct?.product_id == packageVariant?.product_variant_price?.product_id
            );

            if(packageInclude){
              if (
                validateDiscount &&
                discountPackages &&
                discountPackages.length > 0
              ) {
                const discountCodeExists = discountPackages.find(
                  (discountPackage) =>
                    discountPackage?.discount_id == validateDiscount?.id
                );

                if (discountCodeExists) {
                  packageProduct.initialPrice = discountCodeExists?.price;
                  discountProductPrice= parseInt(initialPricePackage)-parseInt(discountCodeExists?.price)
                  packageTotal += discountCodeExists?.price;
                } else {
                  packageTotal += parseInt(packageVariant?.price);
                }
              } else {
                packageTotal += parseInt(packageVariant?.price);
              }
              discountPackageTotal+=discountProductPrice;
              packageProduct.serviceTime=packageVariant?.product_variant_price?.service_time
              packageProduct.distanceCharge=packageVariant?.product_variant_price?.product?.distance_charge
              packageProduct.meta=packageInclude?.meta
            }else{
              packageProduct.packageInclude=false;
            }

            packageProductList.push(packageProduct);

          }



        }
      });
      return {
        packageTotal,
        packageProductList,
        serviceTimePackageTotal,
        discountPackageTotal
      };
    } catch (error) {
      
    }
  }


  public calculateUnlimitedPhotosTotal(orderTotal:number, productList:any){

    const unlimitedPhotos=productList.find((product, index) => {
      return(product.code==ProductCodes.UnlimitedPhotos)
    });

    const luxuryPhotos=productList.find((product, index) => {
      return(product.code==ProductCodes.LuxuryPhotos)
    });

    if(unlimitedPhotos){

      if(luxuryPhotos){
        if(unlimitedPhotos?.packageInclude){
          const luxuryPrice = luxuryPhotos.price-unlimitedPhotos.initialPrice;
          orderTotal-=unlimitedPhotos.initialPrice;
        }else{
          orderTotal-=unlimitedPhotos.price;
        }
      }
    }

    if(luxuryPhotos){

      if(unlimitedPhotos){
        if(luxuryPhotos?.packageInclude){
          orderTotal-=luxuryPhotos.price;
        }

      }
    }

    return orderTotal;
  }

  public calculatePremiumHdWalkthroughVideoTotal(orderTotal:number, productList:any){

    const premium_hd_walkthrough_video=productList.find((product, index) => {
      return(product.code==ProductCodes.PremiumHDWalkthroughVideo)
    });

    if(premium_hd_walkthrough_video){
      const selectedValues=premium_hd_walkthrough_video.meta;
      if(selectedValues&&selectedValues.videos){
        selectedValues.videos.map((selectedItem, index)=>{
          if(selectedItem&& selectedItem.add_agent_intro){
            orderTotal+=50
          }
          if(index==2){
            orderTotal+=50
          }
        })
      }
    }

    return orderTotal;
  }

  public calculateFlyerWinchainTotal(orderTotal:number, productList:any){
    let installationEqualPriceUser = [];

      EqualPriceInstallation.map((item) => {
        let itemEqualPrice = null;
        productList.map((product, index) => {
          if(item == product.code){
            itemEqualPrice={ product, index };
          }
        });

        if (itemEqualPrice && itemEqualPrice.product) {
          installationEqualPriceUser.push(itemEqualPrice.product);
        }
    });

    if (installationEqualPriceUser.length > 1) {
      installationEqualPriceUser.forEach((item, index) => {
        if (index) {
          let itemEqualPrice = null;
          productList.map((product, index) => {
            if(item == product.code){
              itemEqualPrice={ product, index };
            }
          });
          let { product, index } = itemEqualPrice;
          product.price = 0;
          productList[index] = product;
          orderTotal -= 25;
        }
      });
    }

    return orderTotal;
  }

  public calculatePostTotal(post:any, orderTotal:number, productList:any){
    if(post){
      post.map((postItem: { post_type: any; color: string; qty: number; }) => {
        let postService = null;
        productList.map((product, index) => {
          if(product.code == postItem.post_type){
            postService={ index, product }
          }
        });
        if (postService) {
          let { product, index } = postService;

          if (postItem?.color != "white") {
            if (product.price) {
              product.price = (product.price + 10) * postItem.qty;
            }
            if(postItem.qty>1){
              orderTotal += (postItem.qty-1)*(product.price+10)
            }else{

              orderTotal += 10;
            }
          }
          product.qty = postItem.qty;
          product.meta={color:postItem?.color}
          productList[index] = product;
        }
      });
    }


    return orderTotal;
  }

  public calculate2DFloorPlanTotal(orderTotal:number, productList:any){

    const expressMatterport = productList.find((product, index) => {
      return(product.code == ProductCodes.Express3DMatterPort)
    });

    const premium3dMatterport = productList.find((product, index) => {
      return(product.code == ProductCodes.Premium3MatterPort)
    });

    const dFloorPlan = productList.find((product, index) => {
      return(product.code == ProductCodes.TwoDFloorPlan)
    });

    if(premium3dMatterport){

      if(dFloorPlan){
          const dFloorPlanPrice = dFloorPlan.price/2;
          orderTotal-=dFloorPlanPrice;

      }
    }

    if(expressMatterport){

      if(dFloorPlan){
          const dFloorPlanPrice = dFloorPlan.price/2;
          orderTotal-=dFloorPlanPrice;

      }
    }


    return orderTotal;
  }
}
