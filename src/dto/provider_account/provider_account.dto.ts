import { IsEnum, IsNotEmpty } from 'class-validator';
import { Provider } from 'src/utils/enums';

export class ProviderAccountDto {
  @IsEnum(Provider, { each: true })
  @IsNotEmpty()
  provider: Provider;
}
