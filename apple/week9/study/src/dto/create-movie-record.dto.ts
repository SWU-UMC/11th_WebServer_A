import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  Max,
  Min,
} from 'class-validator';

export class CreateMovieRecordDto {
  @ApiProperty({
    description: 'TMDB 영화 ID',
    type: 'integer',
    minimum: 1,
    example: 550,
  })
  @IsNotEmpty({ message: '영화 ID는 필수입니다.' })
  @IsInt({ message: '영화 ID는 정수여야 합니다.' })
  @IsPositive({ message: '영화 ID는 양수여야 합니다.' })
  movieId: number;

  @ApiProperty({
    description: '별점',
    type: 'integer',
    minimum: 1,
    maximum: 5,
    example: 5,
  })
  @IsNotEmpty({ message: '별점은 필수입니다.' })
  @IsInt({ message: '별점은 정수여야 합니다.' })
  @Min(1, { message: '별점은 1점 이상이어야 합니다.' })
  @Max(5, { message: '별점은 5점 이하여야 합니다.' })
  score: number;

  @ApiPropertyOptional({
    description: '한 줄 후기',
    type: String,
    nullable: true,
    example: '다시 보고 싶은 영화',
  })
  @IsOptional()
  comment?: string;

  @ApiProperty({ description: '즐겨찾기 동시 등록 여부', example: true })
  @IsBoolean({ message: '즐겨찾기 추가 여부는 true 또는 false여야 합니다.' })
  addToFavorites: boolean;
}
