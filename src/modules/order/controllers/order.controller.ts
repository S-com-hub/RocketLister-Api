import {
    Body,
    Controller,
    Get,
    HttpCode,
    Param,
    Patch,
    Post,
    Query,
    Request,
    Res,
    UseGuards
} from "@nestjs/common";
import { IPagination, Pager } from "src/core/pagination";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { Roles } from "src/modules/user/decorator/roles.decorator";
import { Role } from "src/modules/user/enum/role.enum";
import { RolesGuard } from "src/modules/user/guard/roles.guard";
import { CartDto } from "../dto/cartOrder.dto";
import { CreateOrderDTO } from "../dto/createOrder.dto";
import { OrderService } from "../services/order.service"; // Change import statement

@Controller('order')
export class OrderController {
    constructor(private orderService: OrderService) {
    }

    @UseGuards(JwtAuthGuard)
    @Get('')
    @HttpCode(200)
    async getOrder(
        @Pager() pagination: IPagination,
        @Request() req,
        @Query('status') status: string,
        @Query('relations') relations?: string[],
        @Query('name') search?: string,
    ) {
        
        return this.orderService.getAll(pagination, req.user.userId, status,relations,search);
    }

    @UseGuards(JwtAuthGuard)
    @Get('/appointments')
    @HttpCode(200)
    async getAppointments(
        @Pager() pagination: IPagination,
        @Request() req,
        @Query('status') status: string,
        @Query('name') search?: string,
    ) {
        return this.orderService.getAllAppointments(pagination, req.user.userId, status, search);
    }  

    @UseGuards(JwtAuthGuard)
    @Post('')
    @HttpCode(201)
    async customerOrderInsert(
        @Body() body,
        @Request() req
    ) {
        //return this.orderService.insertCustomerOrder(body);
    }

    @UseGuards(JwtAuthGuard)
    @Post('/cart')
    @HttpCode(201)
    async insertOrderCart(
        @Body() body,
        @Request() req
    ) {
        //return this.orderService.insertOrderCart(body);
    }

    @UseGuards(JwtAuthGuard)
    @Post('validate/discountcode')
    @HttpCode(201)
    async validateDiscountCode(
        @Body() body: any,
        @Request() req
    ) {
        //return this.discountService.validateDiscount(body.discount_code);
    }

    @UseGuards(JwtAuthGuard)
    @Get('cart-item')
    @HttpCode(200)
    async getCartItem(
        @Body() body: any,
        @Request() req
    ) {
        return this.orderService.getCartItem(req.user.userId);
    }

    @UseGuards(JwtAuthGuard)
    @Post('cart-item')
    @HttpCode(201)
    async saveCartItem(
        @Body() body: CartDto,
        @Request() req
    ) {
        return this.orderService.saveCartItem(body, req.user.userId);
    }

    @UseGuards(JwtAuthGuard)
    @Post('checkout')
    @HttpCode(200)
    async orderCheckout(
        @Body() body: CreateOrderDTO,
        @Request() req
    ) {
        return this.orderService.orderCheckout(req.user.userId, body);
    }

    @Roles(Role.Owner, Role.SuperAdmin)
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Get('admin/:customerId')
    @HttpCode(200)
    async getOrderByCustomerId(
        @Pager() pagination: IPagination,
        @Request() req,
        @Param("customerId") customerId: number,
        @Query('status') status: string,
    ) {
        return this.orderService.getAllByCustomerId(pagination, customerId, status);
    }

    @UseGuards(JwtAuthGuard)
    @Get('customer/:customerId/credits')
    @HttpCode(200)
    async getAvailableCredits(
        @Request() req,
        @Param("customerId") customerId: number,
    ) {
        return this.orderService.getAvailableCredits(customerId);
    }

    @UseGuards(JwtAuthGuard)
    @Post('download')
    @HttpCode(200)
    async downloadImages(@Body('imageUrls') imageUrls: string[],@Res() res: any ) {
       return this.orderService.downloadImage(imageUrls,res);

    }

    @UseGuards(JwtAuthGuard)
    @Get('fully-booked-dates')
    @HttpCode(200)
    async getFullyBookedDates() {
        return this.orderService.getFullyBookedDates();
    }

    @UseGuards(JwtAuthGuard)
    @Patch('listing-flyer/:flyerId')
    @HttpCode(200)
    async updateListingFlyer(
      @Param("flyerId") flyerId,
      @Body() body
    ) {
        return this.orderService.updateListingFlyer(flyerId, body);
    }

}
