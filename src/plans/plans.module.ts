import { Module } from '@nestjs/common';
import { PlansController } from './plans.controller';
import { PlansService } from './plans.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Plan, planShcema } from 'src/schemas/plan.schema';

@Module({
  imports:[MongooseModule.forFeature([{name:Plan.name,schema:planShcema}])],
  controllers: [PlansController],
  providers: [PlansService],
  exports:[PlansService]
})
export class PlansModule {}
