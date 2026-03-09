import { Body, ClassSerializerInterceptor, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Request, UseGuards, UseInterceptors } from '@nestjs/common';
import { LoginRequestDTO } from '../dto/loginRequest.dto';
import { LoginUserDTO } from '../dto/loginUser.dto';
import { RefreshRequestDTO } from '../dto/refreshTokenRequest.dto';
import { ResetPasswordRequestDTO } from '../dto/resetPasswordRequest.dto';
import { ResetPasswordRequestRequestDTO } from '../dto/resetPasswordRequestRequest.dto';
import { ResetPasswordVerifyRequestDTO } from '../dto/resetPasswordVerifyRequest.dto';
import { JwtAuthGuard } from '../guards/jwtAuth.guard';
import { LocalAuthGuard } from '../guards/localAuth.guard';
import { AuthService } from '../services/auth.service';
import { RegisterRequestDTO } from '../dto/registerRequest.dto';
import { UpdatePasswordRequestDTO } from '../dto/updatePasswordRequest.dto';
import { UpdateCustomerRequestDTO } from '../dto/UpdateCustomerRequest.dto';
import { AdminAuthService } from '../services/admin-auth.service';
import { UpdateAdminDTO } from 'src/modules/user/dto/updateAdmin.dto';


@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService,
        private adminAuthService: AdminAuthService) { }

    @UseGuards(LocalAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post('login')
    @HttpCode(200)
    async login(@Request() req, @Body() body: LoginRequestDTO) {
        const loginUser: LoginUserDTO = req.user;
        loginUser.login_device = body.login_device;
        const token=await this.authService.login(loginUser)
        loginUser.accessToken=token.accessToken;
        loginUser.refreshToken=token.refreshToken;
        return loginUser;
    }

    @Post('refresh')
    @HttpCode(200)
    async refresh(@Body() body: RefreshRequestDTO) {
        return this.authService.provideNewAccessToken(body.refreshToken, body.login_device);
    }

    
    @Post('reset-password/request')
    @HttpCode(200)
    async resetPasswordRequest(@Body() body: ResetPasswordRequestRequestDTO) {
        return this.authService.resetPasswordRequest(body.email);
    }

    @Post('reset-password/verify')
    @HttpCode(200)
    async resetPasswordVerify(@Body() body: ResetPasswordVerifyRequestDTO) {
        return this.authService.resetPasswordVerify(body);
    }

    @Post('reset-password')
    @HttpCode(200)
    async resetPassword(@Body() body: ResetPasswordRequestDTO) {
        return this.authService.resetPassword(body);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post('update-password')
    @HttpCode(200)
    async updatePassword(@Request() req, @Body() body: UpdatePasswordRequestDTO) {
        return this.authService.updatePassword(req.user.userId, body);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Get('refresh-login')
    @HttpCode(200)
    async refreshLogin(@Request() req) {
        return this.authService.refreshLogin(req.user.userId);
    }

    
    @Post('register')
    @UseInterceptors(ClassSerializerInterceptor)
    @HttpCode(201)
    async register(@Body() body: RegisterRequestDTO) {
        return this.authService.registerUser(body);
    }
    
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Put('customer/update')
    async updateCustomer(@Request() req, @Body() updateCustomerRequestDTO: UpdateCustomerRequestDTO) {
        return this.authService.updateCustomer(req.user.userId, updateCustomerRequestDTO);
    }



    @Post('admin/reset-password/request')
    @HttpCode(200)
    async resetAdminPasswordRequest(@Body() body: any) {
        return this.adminAuthService.resetAdminPasswordRequest(body.username);
    }

    @Post('admin/reset-password/verify')
    @HttpCode(200)
    async resetAdminPasswordVerify(@Body() body: ResetPasswordVerifyRequestDTO) {
        return this.adminAuthService.resetAdminPasswordVerify(body);
    }

    @Post('admin/reset-password')
    @HttpCode(200)
    async resetAdminPassword(@Body() body: any) {
        return this.adminAuthService.resetAdminPassword(body);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Post('admin/update-password')
    @HttpCode(200)
    async updateAdminPassword(@Request() req, @Body() body: UpdatePasswordRequestDTO) {
        return this.adminAuthService.updateAdminPassword(req.user.userId, body);
    }
    
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @Put('admin/update')
    async updateAdmin(@Request() req, @Body() updateAdminDTO: UpdateAdminDTO) {
        return this.adminAuthService.updateAdminUser(updateAdminDTO, req.user.userId);
    }

    @UseGuards(JwtAuthGuard)
    @UseInterceptors(ClassSerializerInterceptor)
    @HttpCode(200)
    @Delete('delete')
    async deleteCustomer(@Request() req) {
        return this.authService.deleteCustomer(req.user.userId);
    }
}
