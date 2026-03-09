import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ISort } from './interfaces/sort.interface';

export const Sorter = createParamDecorator(
    (data: any, ctx: ExecutionContext): ISort => {
        const req = ctx.switchToHttp().getRequest();
        const sortParams: ISort = {};
        const isExists = req.query && req.query["sort"];
        if (isExists) {
            const query: string = req.query["sort"];
            const sortColumns = query.split(",");
            sortColumns.map((column) => {
                const property: string[] = column.split(".");
                const sortColumn: string = property[0];
                const sortOrder: string = property[1].toUpperCase();
                sortParams[sortColumn] = sortOrder === "ASC" ? "ASC" : "DESC";
            });
        }
        return sortParams;
    },
);
