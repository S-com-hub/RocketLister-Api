import {
    Body,
    Controller,
    HttpCode,
    Param,
    Post,
    UseGuards,
    Request,
    Get
} from "@nestjs/common";
import { JwtAuthGuard } from "src/modules/auth/guards/jwtAuth.guard";
import { AppointmentService } from "../services/appointment.service";

@Controller('appointment')
export class AppointmentController {
    constructor(private appointmentService: AppointmentService) { }
    
    @Get("/:listing_id/other-services")
    @HttpCode(200)
    async getOtherServices(
      @Param("listing_id") listing_id: number,
    ) {
      return this.appointmentService.getOtherServices(listing_id);
    }
    @UseGuards(JwtAuthGuard)
    @Post(':appointment_id/cancel')
    @HttpCode(200)
    async cancelAllAppointments(
        @Param("appointment_id") appointmentId: number,
        @Body() body: any
    ) {
        return this.appointmentService.cancelAllAppointments(appointmentId, body);
    }

    @UseGuards(JwtAuthGuard)
    @Post(':appointment_id/hold')
    @HttpCode(200)
    async onHoldAllAppointments(
        @Param("appointment_id") appointmentId: number,
        @Body() body: any
    ) {
        return this.appointmentService.onHoldAllAppointments(appointmentId, body);
    }

    @UseGuards(JwtAuthGuard)
    @Post("/:listing_id/on-hold-services")
    @HttpCode(200)
    async onHoldAppointment(
      @Param("listing_id") id: number, @Body() body: { appointmentId: number }
    ) {
      return this.appointmentService.onHoldAppointment(id, body);
    }
    
    @UseGuards(JwtAuthGuard)
    @Post("/:listing_id/cancel-services")
    @HttpCode(200)
    async cancelAppointment(
       @Param("listing_id") id: number, @Body() body: { appointmentId: number }, @Request() req
     ) {
       return this.appointmentService.cancelAppointment(id, body, req.user.userId);
     }

    @Post("/:listing_id/reschedule-appointment")
    @HttpCode(200)
    async reschedulingAppointment(@Param("listing_id") id: number ,@Body() body: any) {
      return  this.appointmentService.reschedulingAppointment(id ,body);
    }
     
}
