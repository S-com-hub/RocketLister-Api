import {
  DeepPartial, EntityManager,
  FindManyOptions,
  FindOneOptions, FindOptionsWhere,
  Like, ObjectId,
  Repository,
  UpdateResult,
} from "typeorm";
import { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity";
import { IPagination } from "../pagination";
import { IBaseRepository } from "./interface";

export abstract class BaseRepository<T> implements IBaseRepository<T> {
  private entity: Repository<T>;

  private static _transactionalManager?: EntityManager;

  protected constructor(entity: Repository<T>) {
    this.entity = entity;
  }

  get manager(): EntityManager {
    return BaseRepository._transactionalManager ?? this.entity.manager;
  }

  get repository(): Repository<T> {
    return this.manager.getRepository(this.entity.target);
  }

  /**
   * Get all data with count
   * @param where
   * @param select
   * @param relations
   * @param sort
   * @param page
   * @returns
   */
  async getAll(
    where?: FindManyOptions["where"],
    select?: FindManyOptions["select"],
    relations?: FindManyOptions["relations"],
    sort?: FindManyOptions["order"],
    page?: IPagination
  ): Promise<[T[], number]> {
    const options: Record<string, unknown> = {};
    if (select) {
      options["select"] = select;
    }
    if (where) {
      options["where"] = where;
    }
    if (relations) {
      options["relations"] = relations;
    }
    if (sort) {
      options["order"] = sort;
    }
    if (page) {
      options["skip"] = page.skip;
      options["take"] = page.limit;
    }
    return await this.repository.findAndCount(options);
  } // getAll

  /**
   * Get count with filter
   * @param filter
   * @returns
   */
  async count(filter?: Record<string, unknown>): Promise<number> {
    return await this.repository.count(filter);
  } // count

  /**
   * Get entity by id with relations
   * @param id
   * @param select
   * @param relations
   * @returns
   */
  async getOneById(
    id: number,
    select?: FindManyOptions["select"],
    relations?: FindManyOptions["relations"]
  ): Promise<T> {
    const options: Record<string, unknown> = {};
    options["where"] = {id};
    if (select) {
      options["select"] = select;
    }
    if (relations) {
      options["relations"] = relations;
    }
    return await this.repository.findOne(options);
  } // getOneByIds

  /**
   * Get entity
   * @param where
   * @param select
   * @param relations
   * @returns
   */
  async getOne(
    where: FindOneOptions["where"],
    select?: FindOneOptions["select"],
    relations?: FindManyOptions["relations"]
  ): Promise<T> {
    const options: Record<string, unknown> = {where};
    if (select) {
      options["select"] = select;
    }
    if (relations) {
      options["relations"] = relations;
    }
    return await this.repository.findOne(options);
  } // getOne

  
/**
 * Get entity with complex conditions (e.g., OR conditions)
 * @param conditions
 * @param relations
 * @returns
 */

  async getOneWithOrConditions(
    conditions: Array<FindOptionsWhere<T>>,
    relations?: FindManyOptions<T>['relations'],
  ): Promise<T | undefined> {
    const options: FindOneOptions<T> = {
      where: conditions,
    };
    if (relations) {
      options.relations = relations;
    }
    return this.repository.findOne(options);
  }

  /**
   * Create entity
   * @param data
   * @returns
   */
  async create(data: DeepPartial<T>): Promise<T> {
    return this.repository.save(data);
  } // create

  /**
   * Create and return created entity
   * @param data
   * @returns
   */
  async createAndGetEntity(data: DeepPartial<T>): Promise<T> {
    return this.repository
      .save(data)
      .then(async (entity) => await this.getOneById((entity as any).id));
  } // createAndGetEntity

  async update(
    id:  string | number | Date | ObjectId | string[] | number[] | Date[] | ObjectId[] | FindOptionsWhere<T>,
    data: QueryDeepPartialEntity<T>
  ): Promise<UpdateResult> {
    return this.repository.update(id, data);
  } // update

  /**
   * Update and return updated entity
   * @param id
   * @param data
   * @returns
   */
  async updateAndGetEntity(
    id: number,
    data: QueryDeepPartialEntity<T>
  ): Promise<T> {
    return this.repository
      .update(id, data)
      .then(async () => await this.getOneById(id));
  } // updateAndGetEntity

  async updateAll(
    criteria: number | number[] | FindOptionsWhere<T>,
    partialEntity: QueryDeepPartialEntity<T>
  ) {
    return await this.repository.update(criteria, partialEntity);
  } // updateAll

  /**
   * Delete entity
   * @param id
   * @returns
   */
  async remove(id: number) {
    return await this.repository.delete(id);
  } // remove

  /**
   * Soft delete
   * @param id
   * @returns
   */
  async softDelete(id: number) {
    return await this.repository.softDelete(id);
  } // softDelete

  /**
   * Get all data with count
   * @param where
   * @param search
   * @param select
   * @param relations
   * @param sort
   * @param page
   * @returns
   */
  async getAllWithSearch(
    where?: FindManyOptions['where'],
    search?: FindManyOptions['where'],
    select?: FindManyOptions['select'],
    relations?: FindManyOptions['relations'],
    sort?: FindManyOptions['order'],
    page?: IPagination,
  ): Promise<[T[], number]> {
    if (search) {
      const fields = Object.keys(search);
      if (fields.length > 0) {
        fields.forEach((field) => {
          where[field] = Like(`%${search[field]}%`);
        });
      }
    }

    return await this.getAll(where, select, relations, sort, page);
  } // getAllWithSearch

  /**
   * Delete
   * @returns
   * @param where
   */
  async deletePermanent(where: FindOptionsWhere<any>) {
    return await this.repository.delete(where);
  }

  async transaction<E = T>(operation: (manager: EntityManager) => Promise<E>): Promise<E> {
    if (BaseRepository._transactionalManager) {
      return operation(BaseRepository._transactionalManager);
    }
    return this.entity.manager.transaction(async (manager: EntityManager): Promise<E> => {
      BaseRepository._transactionalManager = manager;
      return operation(manager).finally(() => {
        BaseRepository._transactionalManager = undefined;
      });
    });
  }
}
