import type { Grade } from '../core/types';

export const GRADES: { value: Grade; label: string }[] = [
  { value: 4, label: '4학년' },
  { value: 5, label: '5학년' },
  { value: 6, label: '6학년' },
];

export const NICKNAME_RULES = {
  minLength: 2,
  maxLength: 10,
  /** 한글, 영문, 숫자, 공백만 허용 */
  pattern: /^[가-힣a-zA-Z0-9 ]+$/,
  /** 실명 대신 별명을 쓰도록 안내 */
  hint: '실제 이름 대신 캠퍼스에서 쓸 별명을 정해 주세요. (2~10글자)',
};
