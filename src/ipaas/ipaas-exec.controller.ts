import { Controller } from '@nestjs/common';
import { IpaasExecService } from './ipaas-exec.service';

@Controller('ipaas/exec')
export class IpaasExecController {
  constructor(private readonly ipaasExecService: IpaasExecService) {}
}
