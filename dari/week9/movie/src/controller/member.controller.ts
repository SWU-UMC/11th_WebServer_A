import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CheckResponseDto } from '../dto/check-response.dto';
import { CreateMemberDto } from '../dto/create-member.dto';
import { MemberUpdateRequestDto } from '../dto/member-update-request.dto';
import { AuthGuard } from '../guard/auth.guard';
import type { AuthenticatedRequest } from '../guard/auth.guard';
import { MemberService } from '../service/member.service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
@ApiTags('회원')
@Controller('members')
export class MemberController {
  constructor(
    private readonly memberService: MemberService,
  ) {}


  @ApiOperation({
  summary: '내 정보 조회',
  description:
    'Bearer 토큰으로 로그인한 회원의 정보를 조회합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '내 정보 조회 성공',
  })
  @ApiResponse({
    status: 401,
    description: '토큰이 없거나 유효하지 않음 (AUTH401_2)',
  })
  @ApiResponse({
    status: 404,
    description: '회원을 찾을 수 없음 (MEMBER404_1)',
  })

  @Get('me')
  @UseGuards(AuthGuard)
  async getMyInfo(
    @Req() request: AuthenticatedRequest,
  ) {
    const result = await this.memberService.getMyInfo(
      request.memberId,
    );

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
  summary: '내 정보 수정',
  description:
    'Bearer 토큰으로 로그인한 회원의 닉네임을 수정합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '내 정보 수정 성공',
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
    description: '이미 사용 중인 닉네임 (MEMBER409_1)',
  })

  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyInfo(
    @Req() request: AuthenticatedRequest,
    @Body() dto: MemberUpdateRequestDto,
  ) {
    const result = await this.memberService.updateMyInfo(
      request.memberId,
      dto,
    );

    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 수정했습니다.',
      result,
    };
  }

  @Get('nickname/:nickname')
  checkNickname(
    @Param('nickname') nickname: string,
  ): Promise<CheckResponseDto> {
    return this.memberService.checkNickname(nickname);
  }

  @Get('email/:email')
  checkEmail(
    @Param('email') email: string,
  ): Promise<CheckResponseDto> {
    return this.memberService.checkEmail(email);
  }
  @ApiOperation({
    summary: '회원가입',
    description:
      '이메일, 비밀번호, 닉네임으로 회원을 등록합니다. 토큰이 없어도 호출할 수 있는 공개 API입니다.',
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async signUp(@Body() dto: CreateMemberDto) {
    const result = await this.memberService.signUp(dto);

    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '회원가입에 성공했습니다.',
      result,
    };
  }
}