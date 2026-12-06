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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateMemberDto } from '../dto/create-member.dto.js';
import { MemberService } from '../service/member.service.js';
import type { Request } from 'express'; // 데코레이터 시그니처에 쓰는 타입은 import type 이어야 함
import { AuthGuard } from '../guard/auth.guard.js';
import { MemberInfoResponseDto } from '../dto/member-info-response.dto.js';
import { MemberUpdateRequestDto } from '../dto/member-update-request.dto.js';

@ApiTags('회원')
@Controller('members')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @ApiOperation({
    summary: '닉네임 사용 가능 여부 확인',
    description:
      '경로로 전달한 닉네임을 사용하는 회원이 없으면 available이 true입니다. 로그인 없이 호출할 수 있습니다.',
  })
  @ApiParam({
    name: 'nickname',
    description: '확인할 닉네임',
    schema: { type: 'string', example: '영화조아' },
  })
  @ApiResponse({
    status: 200,
    description: '조회 성공',
    schema: { example: { available: true } },
  })
  @Get('nickname/:nickname')
  checkNickname(@Param('nickname') nickname: string) {
    return this.memberService.checkNickname(nickname);
  }

  @ApiOperation({
    summary: '이메일 사용 가능 여부 확인',
    description:
      '경로로 전달한 이메일로 가입한 회원이 없으면 available이 true입니다. 로그인 없이 호출할 수 있습니다.',
  })
  @ApiParam({
    name: 'email',
    description: '확인할 이메일',
    schema: { type: 'string', example: 'challenger@umc.com' },
  })
  @ApiResponse({
    status: 200,
    description: '조회 성공',
    schema: { example: { available: true } },
  })
  @Get('email/:email')
  checkEmail(@Param('email') email: string) {
    return this.memberService.checkEmail(email);
  }

  @ApiOperation({
    summary: '회원가입',
    description:
      '이메일, 비밀번호, 닉네임으로 회원을 등록합니다. 토큰이 없어도 호출할 수 있는 공개 API입니다.',
  })
  @ApiResponse({
    status: 201,
    description: '회원가입에 성공했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON201',
        message: '회원가입에 성공했습니다.',
        result: {
          memberId: 1,
          email: 'challenger@umc.com',
          nickname: '영화조아',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '올바른 이메일 형식이 아닙니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: '올바른 이메일 형식이 아닙니다.',
        result: null,
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: '이미 사용 중인 이메일입니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON409',
        message: '이미 사용 중인 이메일입니다.',
        result: null,
      },
    },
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

  @ApiOperation({
    summary: '내 회원 정보 조회',
    description: '로그인한 회원의 이메일, 닉네임, 가입 시각을 반환합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '회원 정보를 조회했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '회원 정보를 조회했습니다.',
        result: {
          email: 'challenger@umc.com',
          nickname: '영화조아',
          createdAt: '2026-09-13T21:00:00.000Z',
        },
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
  @Get('me')
  @UseGuards(AuthGuard) // 이 줄이 없으면 토큰 없이도 호출됨
  async getMyInfo(@Req() request: Request) {
    // Guard가 request["memberId"]에 담아둔 값을 꺼냄
    const memberId = request['memberId'] as number;

    const result = await this.memberService.getMyInfo(memberId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 조회했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 회원 정보 수정',
    description: '로그인한 회원의 닉네임을 변경합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '회원 정보를 수정했습니다.',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '회원 정보를 수정했습니다.',
        result: {
          email: 'challenger@umc.com',
          nickname: '영화친구',
          createdAt: '2026-09-13T21:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '닉네임을 입력해주세요.',
    schema: {
      example: {
        isSuccess: false,
        code: 'COMMON400',
        message: '닉네임을 입력해주세요.',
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
    description: '이미 사용 중인 닉네임입니다.',
    schema: {
      example: {
        isSuccess: false,
        code: 'MEMBER409_1',
        message: '이미 사용 중인 닉네임입니다.',
        result: null,
      },
    },
  })
  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyInfo(
    @Req() request: Request,
    @Body() dto: MemberUpdateRequestDto,
  ) {
    const memberId = request['memberId'] as number;

    const result = await this.memberService.updateMyInfo(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 수정했습니다.',
      result,
    };
  }
}
