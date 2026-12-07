import { Body, Controller, Delete, ForbiddenException, Get, NotFoundException, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { IsOptional, IsString, ValidateIf, IsEmail, MaxLength } from 'class-validator';
import { Model, isObjectIdOrHexString } from 'mongoose';
import { CurrentUserDecorator } from '../../common/decorators/current-user.decorator';
import { CurrentUser } from '../../common/interfaces/current-user.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BusinessesService } from '../businesses/businesses.service';
import { ProductsService } from '../products/products.service';
import { Customer } from './customer.schema';

class CreateCustomerDto {
  @IsString()
  @IsOptional()
  @MaxLength(150)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  lastName?: string;

  @IsOptional()
  @ValidateIf((_object, value) => value !== '')
  @IsEmail()
  @MaxLength(254)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  dni?: string;
}

@Controller('customers')
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(
    @InjectModel(Customer.name) private readonly customers: Model<Customer>,
    private readonly businesses: BusinessesService,
    private readonly products: ProductsService,
  ) {}

  private async dealership(user: CurrentUser) {
    if (!['OWNER', 'ADMIN', 'EDITOR'].includes(user.role)) throw new ForbiddenException();
    const business = await this.businesses.getMyBusiness(user);
    if (business.businessType?.trim().toLowerCase() !== 'concesionaria') throw new ForbiddenException();
    return user.businessId;
  }

  @Get()
  async list(@CurrentUserDecorator() user: CurrentUser) {
    return this.customers.find({ businessId: await this.dealership(user) }).sort({ name: 1, _id: 1 }).lean();
  }

  @Post()
  async create(@CurrentUserDecorator() user: CurrentUser, @Body() dto: CreateCustomerDto) {
    return this.customers.create({ dni: dto.dni, name: dto.name, lastName: dto.lastName, email: dto.email, phone: dto.phone, businessId: await this.dealership(user) });
  }

  private async customerFilter(user: CurrentUser, id: string) {
    const businessId = await this.dealership(user);
    if (!isObjectIdOrHexString(id)) throw new NotFoundException('Cliente inexistente');
    return { businessId, _id: id };
  }

  @Patch(':id')
  async edit(@CurrentUserDecorator() user: CurrentUser, @Param('id') id: string, @Body() dto: CreateCustomerDto) {
    const filter = await this.customerFilter(user, id);
    const fields = Object.fromEntries(Object.entries(dto).filter(([field, value]) =>
      ['name', 'lastName', 'email', 'phone', 'dni'].includes(field) && typeof value === 'string'));
    const customer = await this.customers.findOneAndUpdate(filter, { $set: fields }, { new: true, runValidators: true });
    if (!customer) throw new NotFoundException('Cliente inexistente');
    return customer;
  }

  @Put(':id/vehicles/:vehicleId')
  async assign(@CurrentUserDecorator() user: CurrentUser, @Param('id') id: string, @Param('vehicleId') vehicleId: string) {
    const filter = await this.customerFilter(user, id);
    const vehicle = await this.products.findOneAdmin(vehicleId, user);
    if (vehicle.productType !== 'auto') throw new NotFoundException('Vehículo inexistente');
    const result = await this.customers.updateOne(filter, { $addToSet: { vehicleIds: vehicle.id } });
    if (!result.matchedCount) throw new NotFoundException('Cliente inexistente');
    return { ok: true };
  }

  @Delete(':id/vehicles/:vehicleId')
  async unassign(@CurrentUserDecorator() user: CurrentUser, @Param('id') id: string, @Param('vehicleId') vehicleId: string) {
    const filter = await this.customerFilter(user, id);
    const result = await this.customers.updateOne(filter, { $pull: { vehicleIds: vehicleId } });
    if (!result.matchedCount) throw new NotFoundException('Cliente inexistente');
    return { ok: true };
  }
}
