import { ProductCodes } from "../enums/products-code.enum";

// export const WorkflowServices = ["mls", "virtual_twilight", "print_deliver", "marketing"];

export const ListingNeedServices = [ProductCodes.FloorPlan, ProductCodes.TwoDFloorPlan, ProductCodes.CommunityShots, ProductCodes.ExpressHDWalkthroughVideo];

export const EqualPriceInstallation = [ProductCodes.WindChain, ProductCodes.FlyerBox_FlyerTube, ProductCodes.RentalRider];

export const WorkFlowStepProducts={
  [ProductCodes.MLSEntry]:"mls_awaiting_photos" ,
  [ProductCodes.MarketingMaterial]:"links_awaiting_mls",
  [ProductCodes.VirtualStaging]:"vt_awaiting_photos",
  [ProductCodes.VirtualTwilight]:"vtwi_awaiting_photos"
}

export const WorkFlowProducts={
    [ProductCodes.MLSEntry]:"mls" ,
    [ProductCodes.MarketingMaterial]:"links",
    [ProductCodes.VirtualStaging]:"virtualstaging",
    [ProductCodes.VirtualTwilight]:"virtual_twilight"
}

export const ListingNeedServiceTypes = {
  [ProductCodes.FloorPlan]: 'floorplan',
  [ProductCodes.CommunityShots]: 'community_shots',
  [ProductCodes.ExpressHDWalkthroughVideo]: 'express_video_walkthrough',
  [ProductCodes.PremiumHDWalkthroughVideo]: 'premium_video_walkthrough',
  [ProductCodes.ZillowVideoWalkthrough]: 'zillow_video_walkthrough',
  [ProductCodes.Zillow3d]: 'zillow_3d',
  [ProductCodes.Zillow3dTour]: 'zillow_3d_tour',
  [ProductCodes.TwilightPhotos]: 'twilight',
  [ProductCodes.LifestyleSolo]: 'lifestyle_shots',
  [ProductCodes.LifestyleShots]: 'lifestyle_shots',
  [ProductCodes.MatterPort]: 'premium_matterport',
  [ProductCodes.Express3DMatterPort]: 'matterport_express',
  [ProductCodes.Premium3MatterPort]: "premium_matterport",
  [ProductCodes.DroneVideo]: 'drone_video',
  [ProductCodes.DronePhotos]: 'drone_photos',
  [ProductCodes.DroneCommunityPhotos]: 'drone_community_photos',
  [ProductCodes.DroneCommunityVideo]: 'drone_community_video',
  [ProductCodes.TFInteriorExterior]: 'photos_25',
  [ProductCodes.FortyInteriorExterior]: 'photos_40',
  [ProductCodes.FFInteriorExterior]: 'photos_55',
  [ProductCodes.UnlimitedPhotos]: 'photos',
  [ProductCodes.ExteriorOnly]: 'exterior_only',
  [ProductCodes.AgentNarration]: 'agent_narration',
  [ProductCodes.AgentNarrationExpress]: 'agent_narration',
  [ProductCodes.AgentNarrationSocial]: 'agent_narration',
  ["room_1"]: "room_1",
  ["room_2"]: "room_2",
  ["room_3"]: "room_3",
  ["room_4"]: "room_4",
  ["room_5"]: "room_5",
  ["room_6"]: "room_6",
  ["room_7"]: "room_7",
  ["room_8"]: "room_8",
  ["room_9"]: "room_9",
  ['new_enhanced_walkthrough_video']: 'premium_video_walkthrough',
  ['new_walkthrough_video']: 'express_video_walkthrough',
  ['new_express_hd_vertical_reel']: 'vertical_express_wt',
  ['new_express_hd_horizontal_video']: 'horizontal_express_wt',
  ['new_premium_walkthrough_vertical_reel']: 'vertical_premium_wt',
  ['new_premium_walkthrough_horizontal_video']: 'horizontal_premium_wt',
  [ProductCodes.LuxuryPhotos]: 'luxury_photos',
  [ProductCodes.FloorPlan2D]: '2d_floor_plan',
  [ProductCodes.PrintedFlyerDelivery]: 'flyer_delivery',
  [ProductCodes.SocialMediaReel]: 'social_media_reel',
  ['sign_install']: 'sign_install',
  ['rider_install']: 'rider_install',
  ['lockbox_install']: 'lockbox_install',
};

export const ListingCombinedServices = {
  ['new_premium_walkthrough_vertical_horizontal']: ['vertical_premium_wt', 'horizontal_premium_wt'],
  ['new_express_hd_vertical_horizontal']: ['vertical_express_wt', 'horizontal_express_wt'],
  [ProductCodes.DroneCommunityPV]: ['drone_community_photos', 'drone_community_video'],
  [ProductCodes.DronePropertyPV]: ['drone_photos', 'drone_video'],
}

export const AppointmentServiceNote = {
  ['horizontal_express_wt']: 'Shoot horizontal property tour',
  ['vertical_express_wt']: 'Shoot Vertical footage of main areas',
  ['horizontal_premium_wt']: 'Shoot video Horizontal',
  ['vertical_premium_wt']: 'Shoot Vertical footage of main areas',
  ['agent_narration']:'Bring mics for agent narration',
}

export const InstallProducts = {
  'sign': 'new_sign_installation',
  'rider': 'new_rider_installation',
  'lockbox' : 'new_lockbox_installation',
  'rental_rider' : 'new_rental_rider_installation',
  'windchain' : 'new_windchain_installation',
  'flyer_tube' : 'new_flyer_tube_installation',
  'flyer_box' : 'new_flyer_box_installation',
  'post' : 'new_post_installation',
}

export const RemovalProducts = {
  'sign' : 'new_sign_removal',
  'rider' : 'new_rider_removal',
  'lockbox' : 'new_lockbox_removal',
  'rental_rider' : 'new_rental_rider_removal',
  'windchain' : 'new_windchain_removal',
  'flyer_tube' : 'new_flyer_tube_removal',
  'flyer_box' : 'new_flyer_box_removal',
  'post' : 'new_post_removal',
  'lockbox - SentriLock' : 'new_sentri_lockbox_removal',
  'lockbox - Supra' : 'new_supra_lockbox_removal',
  'lockbox - Construction' : 'new_construction_lockbox_removal',
  'key_transfer' : 'key_transfer'
}

export const ExcludedPrepTimeProducts = [
  ProductCodes.DroneCommunityPhotos,
  ProductCodes.DroneCommunityPV,
  ProductCodes.DronePhotos,
  ProductCodes.DroneCommunityVideo,
  ProductCodes.DroneVideo,
  ProductCodes.DronePropertyPV,
  ProductCodes.PrintedFlyerDelivery,
  ProductCodes.CommunityShots
];

export const InventoryProducts={
  'new_post_installation':'new_standard_post',
  'new_flyer_box_installation':'new_flyer_box/flyer_tube_rental',
  'new_rental_rider_installation':'new_rental_rider',
  'new_flyer_tube_installation':'flyer_tube_rental',
  'new_windchain_installation':'new_wind_chain',
  'new_lockbox_installation':'new_install_lockbox_only',
  'new_sign_installation':'new_install_sign_only',
  'new_rider_installation':'new_install_rider_only'
}