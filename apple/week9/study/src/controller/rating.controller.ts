import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express'; // 데코레이터 시그니처에 쓰는 타입은 import type 이어야 함
import { CreateRatingDto } from '../dto/create-rating.dto.js';
import { UpdateRatingDto } from '../dto/update-rating.dto.js';
import { RatingService } from '../service/rating.service.js';
import { AuthGuard } from '../guard/auth.guard.js';

@ApiTags('평점')
@Controller()
export class RatingController {
  constructor(private readonly ratingService: RatingService) {}

  // 5주차에 만든 유저별 평점 조회. 공개 API라 AuthGuard를 붙이지 않음.
  @ApiOperation({
    summary: '회원별 평점 조회',
    description: '회원이 작성한 평점을 최근 등록한 순서로 반환합니다.',
  })
  @ApiParam({
    name: 'memberId',
    description: '조회할 회원 ID',
    schema: { type: 'integer', example: 1 },
  })
  @ApiResponse({
    status: 200,
    description: '조회 성공',
    schema: {
      example: [
        {
          ratingId: 1,
          movieId: 550,
          score: 5,
          comment: '다시 보고 싶은 영화',
          createdAt: '2026-09-13T21:00:00.000Z',
          updatedAt: '2026-09-13T21:00:00.000Z',
        },
      ],
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Validation failed (numeric string is expected)',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: 'Validation failed (numeric string is expected)',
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
  @Get('members/:memberId/ratings')
  getMemberRatings(@Param('memberId', ParseIntPipe) memberId: number) {
    return this.ratingService.getRatingsByMember(memberId);
  }

  // 경로에서 members/:memberId가 사라지고 memberId는 Guard가 담아둔 값을 씀
  @ApiOperation({
    summary: '평점 등록',
    description:
      '로그인한 회원이 TMDB 영화 ID에 1~5점의 별점과 선택 후기를 등록합니다. 같은 영화에 이미 평점을 남겼으면 409를 반환합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 201,
    description: '평점을 등록했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON201',
        message: '평점을 등록했습니다.',
        result: {
          ratingId: 1,
          movieId: 550,
          score: 5,
          comment: '다시 보고 싶은 영화',
          createdAt: '2026-09-13T21:00:00.000Z',
          updatedAt: '2026-09-13T21:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '별점은 5점 이하여야 합니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: '별점은 5점 이하여야 합니다.',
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
    description: '이미 이 영화에 평점을 남기셨습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING409_1',
        message: '이미 이 영화에 평점을 남기셨습니다.',
        result: null,
      },
    },
  })
  @Post('ratings')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Req() request: Request, @Body() dto: CreateRatingDto) {
    const memberId = request['memberId'] as number;

    const result = await this.ratingService.create(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '평점을 등록했습니다.',
      result,
    };
  }

  // 경로에서도 :memberId가 사라지고 Guard가 담아둔 값을 씀
  @ApiOperation({
    summary: '내 평점 수정',
    description:
      '별점을 변경합니다. 후기를 생략하거나 null을 보내면 기존 후기를 지웁니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiParam({
    name: 'ratingId',
    description: '수정할 평점 ID',
    schema: { type: 'integer', example: 1 },
  })
  @ApiResponse({
    status: 200,
    description: '평점을 수정했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '평점을 수정했습니다.',
        result: {
          ratingId: 1,
          movieId: 550,
          score: 4,
          comment: null,
          createdAt: '2026-09-13T21:00:00.000Z',
          updatedAt: '2026-09-13T21:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Validation failed (numeric string is expected)',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: 'Validation failed (numeric string is expected)',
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
    status: 403,
    description: '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING403_1',
        message: '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: '해당 평점을 찾을 수 없습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING404_1',
        message: '해당 평점을 찾을 수 없습니다.',
        result: null,
      },
    },
  })
  @Patch('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async update(
    @Req() request: Request,
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Body() dto: UpdateRatingDto,
  ) {
    const memberId = request['memberId'] as number;

    const result = await this.ratingService.update(memberId, ratingId, dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점을 수정했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 평점 삭제',
    description:
      '평점 ID로 로그인한 회원이 작성한 평점을 삭제합니다. 삭제에 성공하면 result는 null입니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiParam({
    name: 'ratingId',
    description: '삭제할 평점 ID',
    schema: { type: 'integer', example: 1 },
  })
  @ApiResponse({
    status: 200,
    description: '평점을 삭제했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '평점을 삭제했습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Validation failed (numeric string is expected)',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: 'Validation failed (numeric string is expected)',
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
    status: 403,
    description: '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING403_1',
        message: '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: '해당 평점을 찾을 수 없습니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'RATING404_1',
        message: '해당 평점을 찾을 수 없습니다.',
        result: null,
      },
    },
  })
  @Delete('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async delete(
    @Req() request: Request,
    @Param('ratingId', ParseIntPipe) ratingId: number,
  ) {
    const memberId = request['memberId'] as number;

    await this.ratingService.delete(memberId, ratingId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점을 삭제했습니다.',
      result: null,
    };
  }
}
