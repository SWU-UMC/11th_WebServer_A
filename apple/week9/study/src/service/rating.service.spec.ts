import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApiException } from '../exception/api.exception.js';
import { Rating } from '../entity/rating.entity.js';
import { Member } from '../entity/member.entity.js';
import { RatingService } from './rating.service.js';
import { vi as jest } from 'vitest';

describe('RatingService', () => {
  let ratingService: RatingService;

  const ratingRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };
  const memberRepository = {
    findOneBy: jest.fn(),
  };

  const member = { memberId: 1, nickname: '영화조아' } as Member;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RatingService,
        { provide: getRepositoryToken(Rating), useValue: ratingRepository },
        { provide: getRepositoryToken(Member), useValue: memberRepository },
      ],
    }).compile();

    ratingService = module.get<RatingService>(RatingService);
  });

  it('이미 평점을 남긴 영화면 RATING409_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 같은 회원이 같은 영화에 이미 평점을 남긴 상황
    memberRepository.findOneBy.mockResolvedValue(member);
    ratingRepository.findOne.mockResolvedValue({ ratingId: 1, member, movieId: 550 });

    // when & then
    await expect(
      ratingService.create(member.memberId, { movieId: 550, score: 5 }),
    ).rejects.toMatchObject({
      constructor: ApiException,
      code: 'RATING409_1',
    });
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });

  it('다른 회원의 평점을 수정하면 RATING403_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 회원 1이 작성한 평점을 회원 2가 수정하려는 상황
    ratingRepository.findOne.mockResolvedValue({ ratingId: 1, member });

    // when & then
    await expect(ratingService.update(2, 1, { score: 4 })).rejects.toMatchObject({
      constructor: ApiException,
      code: 'RATING403_1',
    });
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });
});
