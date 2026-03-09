import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { BaseRepository } from "src/core/repository";
import { Not, Repository } from "typeorm";
import { ListingPhoto } from "../entities/listing_photo.entity";

@Injectable()
export class ListingPhotoRepository
  extends BaseRepository<ListingPhoto> {
  constructor(@InjectRepository(ListingPhoto) private readonly listingPhotoRepository: Repository<ListingPhoto>) {
    super(listingPhotoRepository);
  }

  async getAllMlsImageUrl(listing_id: number, photo_class: string) {
    const MlsDownloadUrl = await this.listingPhotoRepository
      .createQueryBuilder("lp")
      .select(['thumb.filename AS filename','photo.original_filename AS originalName'])
      .leftJoin("lp.photo", "photo")
      .leftJoin("photo.thumb", "thumb")
      .where("lp.listing_id=:listing_id", { listing_id: listing_id })
      .andWhere("thumb.thumb_config = :thumbConfig", { thumbConfig: 'standard_resolution' })
      .andWhere("photo.photo_class = :photo_class", { photo_class })
      .groupBy('photo.filename')
      .getRawMany();
    return MlsDownloadUrl;
  }

  async getHighResolutionImageUrl(listing_id: number, photo_class: string) {
    const highResolutionImage = await this.listingPhotoRepository
      .createQueryBuilder("lp")
      .select(['photo.filename AS filename','photo.original_filename AS originalName'])
      .leftJoin("lp.photo", "photo")
      .where("lp.listing_id=:listing_id", { listing_id: listing_id })
      .andWhere("photo.photo_class = :photo_class AND photo.width > :width", {
        photo_class,
        width: 2000,
      })
      .groupBy('photo.filename')
      .getRawMany();
    return highResolutionImage;
  }

  async getAllWithThumbs(listingId) {
    const listingPhotos = await this.listingPhotoRepository.createQueryBuilder("lp")
      .select("lp.id, photo.filename, thumb.filename AS thumb, standard_resolution.filename AS standard_resolution," +
        "photo.photo_class, photo.original_filename, lp.display_order")
      .innerJoin("lp.photo", "photo")
      .innerJoin("thumb", "thumb", "photo.filename = thumb.photo_filename")
      .innerJoin("thumb", "standard_resolution", "photo.filename = standard_resolution.photo_filename")
      .where("lp.listing_id=:listing_id", { listing_id: listingId })
      .andWhere("thumb.thumb_config = 'upload_thumb'")
      .andWhere("standard_resolution.thumb_config = 'standard_resolution'")
      .orderBy("lp.display_order, lp.id, photo.photo_class")
      .getRawMany();

    return listingPhotos;
  }

}
