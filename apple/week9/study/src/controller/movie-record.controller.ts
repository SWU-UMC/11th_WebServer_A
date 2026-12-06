import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { CreateMovieRecordDto } from '../dto/create-movie-record.dto.js';
import { AuthGuard } from '../guard/auth.guard.js';
import { MovieRecordService } from '../service/movie-record.service.js';

@ApiTags('영화 기록')
@ApiBearerAuth('bearerAuth')
@Controller('movie-records')
@UseGuards(AuthGuard)
export class MovieRecordController {
  constructor(private readonly movieRecordService: MovieRecordService) {}

  @ApiOperation({
    summary: '영화 기록 등록',
    description:
      '평점을 저장하며, addToFavorites가 true이면 즐겨찾기도 같은 트랜잭션에서 저장합니다. false이면 응답의 favorite는 null입니다.',
  })
  @ApiResponse({
    status: 201,
    description: '영화 기록을 저장했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON201',
        message: '영화 기록을 저장했습니다.',
        result: {
          rating: {
            ratingId: 1,
            movieId: 550,
            score: 5,
            comment: '다시 보고 싶은 영화',
            createdAt: '2026-09-13T21:00:00.000Z',
            updatedAt: '2026-09-13T21:00:00.000Z',
          },
          favorite: {
            favoriteId: 1,
            movieId: 550,
            createdAt: '2026-09-13T21:00:00.000Z',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '즐겨찾기 추가 여부는 true 또는 false여야 합니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: '즐겨찾기 추가 여부는 true 또는 false여야 합니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 401,
    description:
      'JWT 인증 실패 (누락 AUTH401_2, 무효 AUTH401_3, 만료 AUTH401_4)',
    schema: {
      example: {
        isSuccess: false,
        code: 'AUTH401_2',
        message: '로그인이 필요한 요청입니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: '해당 회원을 찾을 수 없습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'MEMBER404_1',
        message: '해당 회원을 찾을 수 없습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: '이미 등록된 평점 또는 즐겨찾기',
    content: {
      'application/json': {
        examples: {
          RATING409_1: {
            value: {
              isSuccess: false,
              code: 'RATING409_1',
              message: '이미 이 영화에 평점을 남기셨습니다.',
              result: null,
            },
          },
          FAVORITE409_1: {
            value: {
              isSuccess: false,
              code: 'FAVORITE409_1',
              message: '이미 이 영화를 즐겨찾기하셨습니다.',
              result: null,
            },
          },
        },
      },
    },
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Req() request: Request, @Body() dto: CreateMovieRecordDto) {
    const memberId = request['memberId'] as number;
    const result = await this.movieRecordService.create(memberId, dto);

    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '영화 기록을 저장했습니다.',
      result,
    };
  }
}
