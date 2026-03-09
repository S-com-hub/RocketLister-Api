import { AffiliateTier } from '../enums/affiliate-tier.enum';
import { LandingPageAssetSource } from '../enums/landing-page-asset-source.enum';

export interface AffiliateTierConfig {
    creditsPerOrder: number;
    referralThreshold: number;
}

export interface AffiliateTierConfigs {
    [key: string]: AffiliateTierConfig;
}

export interface LandingPageAssetSourceConfig {
    baseUrl: string;
}

export interface LandingPageAssetSourceConfigs {
    [key: string]: LandingPageAssetSourceConfig;
}

export interface AffiliateConfig {
    creditValue: number;
    orderThreshold: number;
    referralExpiry: number;
    discountThreshold: number;
    creditCap: number;
    baseUrl: string;
    defaultLandingPageName: string;
    orderNotificationLimit: number;
    tierConfigs: AffiliateTierConfigs;
    landingPageAssetSourceConfigs: LandingPageAssetSourceConfigs;
}
export const defaultAffiliateConfig : AffiliateConfig = {
    creditValue: 1.0, // $1 per credit
    orderThreshold: 150.0, // $150 minimum order value to earn credits
    referralExpiry: 365, // 365 days after first order
    discountThreshold: 15.0, // $15.00 maximum discount per order to receive credits
    creditCap: 100, // Maximum credits per affiliate
    orderNotificationLimit: 4, // Maximum order notifications per affiliate
    baseUrl: '/affiliate', // Base URL for affiliate links
    defaultLandingPageName: 'generic', // Default landing page for affiliate
    tierConfigs: {
        [AffiliateTier.normal]: { creditsPerOrder: 10, referralThreshold: 1 },
        [AffiliateTier.bronze]: { creditsPerOrder: 20, referralThreshold: 21 },
        [AffiliateTier.silver]: { creditsPerOrder: 30, referralThreshold: 51 },
        [AffiliateTier.gold]: { creditsPerOrder: 40, referralThreshold: 101 },
    },
    landingPageAssetSourceConfigs: {
        [LandingPageAssetSource.samples]: { baseUrl: "https://listerimages.s3.us-west-1.amazonaws.com/img/rl-samples" },
        [LandingPageAssetSource.affiliate]: { baseUrl: "https://listerdocs.s3.us-west-1.amazonaws.com/landing-page-assets"}
    }   
}
