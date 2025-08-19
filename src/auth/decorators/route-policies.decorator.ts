import { SetMetadata } from '@nestjs/common';
import { RoutePoliciesEnum } from '../enum/route-policies.enum';
import { ROUTE_POLICIES_KEY } from '../auth.const';

export const SetRoutePolicies = (policy: RoutePoliciesEnum) =>
  SetMetadata(ROUTE_POLICIES_KEY, policy);
