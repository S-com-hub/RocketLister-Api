import { IBaseRepository } from "src/core/repository/interface";
import { RiderType } from "../../entities/rider-type.entity";

export const IRiderTypesRepositoryInterface = "IRiderTypesRepository";

export interface IRiderTypesRepository extends IBaseRepository<RiderType> {
  //   specific to advertisement
}
