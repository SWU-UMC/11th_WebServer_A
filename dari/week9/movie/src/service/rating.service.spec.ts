import {
  Test,
  TestingModule,
} from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Member } from '../entity/member.entity';
import { Rating } from '../entity/rating.entity';
import { RatingService } from './rating.service';

describe('RatingService', () => {
  let ratingService: RatingService;

  const ratingRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  const memberRepository = {
    findOneBy: jest.fn(),
  };

  const member = {
    memberId: 1,
    email: 'member1@umc.com',
    nickname: '영화조아',
  } as Member;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          RatingService,
          {
            provide: getRepositoryToken(Rating),
            useValue: ratingRepository,
          },
          {
            provide: getRepositoryToken(Member),
            useValue: memberRepository,
          },
        ],
      }).compile();

    ratingService =
      module.get<RatingService>(RatingService);
  });

  it('같은 영화에 평점을 중복 등록하면 RATING409_1 예외를 던지고 저장하지 않는다', async () => {
    // given
    memberRepository.findOneBy.mockResolvedValue(
      member,
    );
    ratingRepository.findOne.mockResolvedValue({
      ratingId: 1,
      movieId: 550,
      member,
    });

    // when & then
    await expect(
      ratingService.create(1, {
        movieId: 550,
        score: 5,
        comment: '재미있어요.',
      }),
    ).rejects.toMatchObject({
      code: 'RATING409_1',
    });

    expect(
      ratingRepository.save,
    ).not.toHaveBeenCalled();
  });

  it('다른 회원의 평점을 수정하면 RATING403_1 예외를 던지고 저장하지 않는다', async () => {
    // given
    const otherMember = {
      memberId: 2,
      email: 'member2@umc.com',
      nickname: '다른회원',
    } as Member;

    ratingRepository.findOne.mockResolvedValue({
      ratingId: 10,
      movieId: 550,
      score: 3,
      comment: null,
      member: otherMember,
    } as Rating);

    // when & then
    await expect(
      ratingService.update(1, 10, {
        score: 5,
        comment: '수정할 수 없어야 합니다.',
      }),
    ).rejects.toMatchObject({
      code: 'RATING403_1',
    });

    expect(
      ratingRepository.save,
    ).not.toHaveBeenCalled();
  });
});