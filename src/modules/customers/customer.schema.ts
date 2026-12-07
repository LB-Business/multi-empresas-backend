import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Customer {
  @Prop({ required: true, index: true })
  businessId!: string;

  @Prop({ default: '', trim: true })
  name!: string;

  @Prop({ default: '', trim: true })
  phone!: string;

  @Prop({ default: '', trim: true })
  lastName!: string;

  @Prop({ default: '', trim: true })
  email!: string;

  @Prop({ default: '', trim: true })
  dni!: string;

  @Prop({ type: [String], default: [] })
  vehicleIds!: string[];
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);
