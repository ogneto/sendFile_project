import { registerAs } from '@nestjs/config';

export default registerAs('jwtConfigurations', () => {
  return {
    secret: process.env.JWT_SECRET,
    audience: process.env.JWT_AUDIENCE,
    issuer: process.env.JWT_ISSUER,
    expiresIn: Number(process.env.JWT_TTL),
    expiresInRefresh: Number(process.env.JWT_TTL_REFRESH),
  };
});
