import type { ClassValue } from 'clsx'
import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * globals.css의 글자 크기 토큰을 tailwind-merge에 알려 준다.
 * 알려 주지 않으면 `text-body`(크기)와 `text-ink-700`(색)을 같은 종류로 보고 하나를 지운다.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'label',
        'caption',
        'body-s',
        'body',
        'section',
        'heading',
        'title',
        'number-s',
        'number-l',
      ],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
