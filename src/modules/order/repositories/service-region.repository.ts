import {Repository, EntityRepository, Not} from "typeorm";
import { BaseRepository } from 'src/core/repository';
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IServiceRegionRepository } from "../interface/service-region-repository.interface";
import { ServiceRegion } from "../entities/service-region.entity";

@Injectable()
export class ServiceRegionsRepository extends BaseRepository<ServiceRegion> implements IServiceRegionRepository {

  constructor(@InjectRepository(ServiceRegion) private readonly serviceRegionRepository: Repository<ServiceRegion>) {
    super(serviceRegionRepository);
  }

  async getServiceRegion(targetLat: number,
    targetLng: number,): Promise<any>{

      const query = this.serviceRegionRepository
      .createQueryBuilder('service_region')
      .select([
        'service_region.id',
        'service_region.name',
        'JSON_UNQUOTE(JSON_EXTRACT(service_region.bounds, "$[0].lat")) AS lat',
        'JSON_UNQUOTE(JSON_EXTRACT(service_region.bounds, "$[0].lng")) AS lng',
      ])
      .where(
        `ST_Distance(
          POINT(
            JSON_UNQUOTE(JSON_EXTRACT(service_region.bounds, "$[0].lat")),
            JSON_UNQUOTE(JSON_EXTRACT(service_region.bounds, "$[0].lng"))
          ),
          POINT(:targetLat, :targetLng)
        ) <= :radiusInMeters`,
        {
          targetLat,
          targetLng,
          radiusInMeters:200
        },
      );

    return query.getOne();
  };

    async getServiceRegionv2(lat, lng) {
        let serviceRegions = await this.serviceRegionRepository.find({where: {is_deleted: 0, type: Not('removal')}});
        return await this.findAdequateServiceRegion(serviceRegions, {x: lat, y: lng});
    }

    async getRemovalServiceRegion(lat, lng) {
        let serviceRegions = await this.serviceRegionRepository.find({where: {is_deleted: 0, type: 'removal'}});
        return await this.findAdequateServiceRegion(serviceRegions, {x: lat, y: lng});
    }

    async findAdequateServiceRegion(serviceRegions: ServiceRegion[], point: {x,y}) {
        for (const region of serviceRegions) {
            let convertedBounds: any[] = await this.convertBounds(region.bounds);
            let isInPoly = await this.pointInPoly(point, convertedBounds);

            if (isInPoly) return region;
        }
        return false;
    }

    async convertBounds(bounds: string) {
        let jsonBounds = JSON.parse(bounds);
        let newBounds = [];

        jsonBounds.forEach((bound: { lat: any; lng: any; }) => {
            newBounds.push({x: parseFloat(bound.lat), y: parseFloat(bound.lng)});
        })

        return newBounds;
    }

    async pointInPoly(p: { x: number; y: number; }, polygon: string | any[]) {
        let isInside = false;
        let minX = polygon[0].x, maxX = polygon[0].x;
        let minY = polygon[0].y, maxY = polygon[0].y;
        for (let n = 1; n < polygon.length; n++) {
            const q = polygon[n];
            minX = Math.min(q.x, minX);
            maxX = Math.max(q.x, maxX);
            minY = Math.min(q.y, minY);
            maxY = Math.max(q.y, maxY);
        }

        if (p.x < minX || p.x > maxX || p.y < minY || p.y > maxY) {
            return false;
        }

        let i = 0, j = polygon.length - 1;
        for ( j; i < polygon.length; j = i++) {
            if ( (polygon[i].y > p.y) != (polygon[j].y > p.y) &&
                p.x < (polygon[j].x - polygon[i].x) * (p.y - polygon[i].y) / (polygon[j].y - polygon[i].y) + polygon[i].x ) {
                isInside = !isInside;
            }
        }

        return isInside;
    }
}