import { Body, Controller, Post } from '@nestjs/common';
import { IpaasExecService } from './ipaas-exec.service';
import { ExecuteActionDto } from './dto/Exec-action.dto';

@Controller('ipaas/exec')
export class IpaasExecController {
  constructor(private readonly ipaasExecService: IpaasExecService) {}

  @Post('action')
  async executeAction(@Body() body: ExecuteActionDto) {
    return this.ipaasExecService.executeAction(body);
  }
}
