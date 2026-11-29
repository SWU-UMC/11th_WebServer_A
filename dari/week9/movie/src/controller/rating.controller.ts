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
import { CreateRatingDto } from '../dto/create-rating.dto';
import { UpdateRatingDto } from '../dto/update-rating.dto';
import { AuthGuard } from '../guard/auth.guard';
import type { AuthenticatedRequest } from '../guard/auth.guard';
import { RatingService } from '../service/rating.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('평점')
@Controller()
export class RatingController {
  constructor(
    private readonly ratingService: RatingService,
  ) {}

  @ApiOperation({
  summary: '회원별 평점 목록 조회',
  description:
    '회원 ID로 해당 회원이 작성한 평점 목록을 조회합니다. 토큰 없이 호출할 수 있는 공개 API입니다.',
  })
  @ApiResponse({
    status: 200,
    description: '평점 목록 조회 성공',
  })
  @ApiResponse({
    status: 404,
    description: '회원을 찾을 수 없음 (MEMBER404_1)',
})
  // 기존 공개 조회 API는 유지합니다.
  @Get('members/:memberId/ratings')
  getMemberRatings(
    @Param('memberId', ParseIntPipe) memberId: number,
  ) {
    return this.ratingService.getRatingsByMember(memberId);
  }

  @ApiOperation({
  summary: '평점 등록',
  description:
    '로그인한 회원이 영화에 점수와 후기를 등록합니다. Bearer 토큰이 필요합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 201,
    description: '평점 등록 성공',
  })
  @ApiResponse({
    status: 401,
    description: '토큰이 없거나 유효하지 않음 (AUTH401_2)',
  })
  @ApiResponse({
    status: 404,
    description: '회원을 찾을 수 없음 (MEMBER404_1)',
  })
  @ApiResponse({
    status: 409,
    description: '이미 해당 영화에 평점을 등록함 (RATING409_1)',
  })

  @Post('ratings')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateRatingDto,
  ) {
    const result = await this.ratingService.create(
      request.memberId,
      dto,
    );

    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '평점을 등록했습니다.',
      result,
    };
  }

  @ApiOperation({
  summary: '평점 수정',
  description:
    '로그인한 회원이 본인이 작성한 평점과 후기를 수정합니다. Bearer 토큰이 필요합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '평점 수정 성공',
  })
  @ApiResponse({
    status: 401,
    description: '토큰이 없거나 유효하지 않음 (AUTH401_2)',
  })
  @ApiResponse({
    status: 403,
    description: '다른 회원이 작성한 평점임 (RATING403_1)',
  })
  @ApiResponse({
    status: 404,
    description: '평점을 찾을 수 없음 (RATING404_1)',
  })
  @Patch('ratings/:ratingId')
  @UseGuards(AuthGuard)
  async update(
    @Req() request: AuthenticatedRequest,
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Body() dto: UpdateRatingDto,
  ) {
    await this.ratingService.update(
      request.memberId,
      ratingId,
      dto,
    );

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점 수정에 성공했습니다.',
      result: null,
    };
  }

  @ApiOperation({
  summary: '평점 삭제',
  description:
    '로그인한 회원이 본인이 작성한 평점을 삭제합니다. Bearer 토큰이 필요합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '평점 삭제 성공',
  })
  @ApiResponse({
    status: 401,
    description: '토큰이 없거나 유효하지 않음 (AUTH401_2)',
  })
  @ApiResponse({
    status: 403,
    description: '다른 회원이 작성한 평점임 (RATING403_1)',
  })
  @ApiResponse({
    status: 404,
    description: '평점을 찾을 수 없음 (RATING404_1)',
  })
  @Delete('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async delete(
    @Req() request: AuthenticatedRequest,
    @Param('ratingId', ParseIntPipe) ratingId: number,
  ) {
    await this.ratingService.delete(
      request.memberId,
      ratingId,
    );

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점 삭제에 성공했습니다.',
      result: null,
    };
  }
}