import * as handlebars from "handlebars";

export function registerHandlebarsHelpers(): void {
    handlebars.registerHelper('eq', (a: any, b: any) => a === b);
    handlebars.registerHelper('lt', (a: any, b: any) => a < b);
    handlebars.registerHelper('gt', (a: any, b: any) => a > b);
}