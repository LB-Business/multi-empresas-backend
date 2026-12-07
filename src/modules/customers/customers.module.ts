import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BusinessesModule } from '../businesses/businesses.module';
import { ProductsModule } from '../products/products.module';
import { Customer, CustomerSchema } from './customer.schema';
import { CustomersController } from './customers.controller';

@Module({
  imports: [BusinessesModule, ProductsModule, MongooseModule.forFeature([{ name: Customer.name, schema: CustomerSchema }])],
  controllers: [CustomersController],
})
export class CustomersModule {}
