import { IPagination } from "src/core/pagination";
import { DeepPartial, FindOneOptions, FindManyOptions } from "typeorm";
import { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity";
export interface IBaseRepository<T> {
  /**
   * Create entity and return
   * @param data
   */
  create(data: DeepPartial<T>): Promise<T>;

  getOne(
    where: FindOneOptions["where"],
    select?: FindOneOptions["select"],
    relations?: FindManyOptions["relations"]
  ): Promise<T>;

  getOneById(
    id: number,
    select?: FindManyOptions["select"],
    relations?: FindManyOptions["relations"]
  ): Promise<T>;

  createAndGetEntity(data: DeepPartial<T>): Promise<T>;

  getAll(
    where?: FindManyOptions["where"],
    select?: FindManyOptions["select"],
    relations?: FindManyOptions["relations"],
    sort?: FindManyOptions["order"],
    page?: IPagination
  ): Promise<[T[], number]>;

  updateAndGetEntity(id: number, data: QueryDeepPartialEntity<T>): Promise<T>;

  softDelete(id: number)
}
