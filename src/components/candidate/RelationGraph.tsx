type RelatedVideo = {
  label: string
  accountCount: number
  /** 있으면 노드에 마우스를 올렸을 때 보여 준다 */
  title?: string
}

type RelationGraphProps = {
  score: number
  videos: readonly RelatedVideo[]
  moreVideoCount: number
}

// 피그마 A3 관계 그래프의 좌표를 그대로 옮겼다. 원 둘레를 7칸으로 나눠 위에서부터 시계 방향으로
// 상위 영상 6개를 놓고, 마지막 칸에 나머지 영상 수(더보기)를 둔다.
const CENTER = { x: 300, y: 280 }
const ORBIT_RADIUS = 178
const SLOT_COUNT = 7
const MAX_VIDEOS = SLOT_COUNT - 1
const NODE_RADII = [44, 40, 35, 35, 31, 31] as const
const HIGHLIGHT_COUNT = 4
// 피그마는 하위 노드를 #a1a1aa로 칠했지만 흰 글자 대비가 낮아 ink-500을 쓴다.
// 그래프 안 글자는 토큰에 없는 크기라 SVG 속성으로 둔다.

function slotPosition(slot: number) {
  const angle = -Math.PI / 2 + (slot * 2 * Math.PI) / SLOT_COUNT
  return {
    x: CENTER.x + ORBIT_RADIUS * Math.cos(angle),
    y: CENTER.y + ORBIT_RADIUS * Math.sin(angle),
  }
}

/** 후보 상세(A3·I2)의 관계 그래프. 가운데에 탐지 점수, 둘레에 계정 수가 많은 영상을 둔다. */
export function RelationGraph({ score, videos, moreVideoCount }: RelationGraphProps) {
  const shown = videos.slice(0, MAX_VIDEOS)
  const more = slotPosition(MAX_VIDEOS)
  const summary = shown.map((video) => `${video.label} 계정 ${video.accountCount}`).join(', ')

  return (
    <svg
      viewBox="0 0 600 500"
      role="img"
      aria-label={`점수 ${score}. ${summary}${moreVideoCount > 0 ? `, 그 밖의 영상 ${moreVideoCount}개` : ''}`}
      className="w-full max-w-150"
    >
      <circle cx={CENTER.x} cy={CENTER.y} r={ORBIT_RADIUS} className="fill-none stroke-line" />
      {shown.map((video, index) => {
        const { x, y } = slotPosition(index)
        return (
          <line
            key={video.label}
            x1={CENTER.x}
            y1={CENTER.y}
            x2={x}
            y2={y}
            strokeWidth={2}
            className="stroke-line"
          />
        )
      })}
      {moreVideoCount > 0 ? (
        <line
          x1={CENTER.x}
          y1={CENTER.y}
          x2={more.x}
          y2={more.y}
          strokeWidth={1.5}
          strokeDasharray="3 5"
          className="stroke-line"
        />
      ) : null}

      <circle cx={CENTER.x} cy={CENTER.y} r={66} className="fill-brand" />
      <text
        x={CENTER.x}
        y={CENTER.y - 10}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-on-primary text-number-l font-bold"
      >
        {score}
      </text>
      <text
        x={CENTER.x}
        y={CENTER.y + 23}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={12}
        className="fill-line font-medium"
      >
        점수
      </text>

      {shown.map((video, index) => {
        const { x, y } = slotPosition(index)
        return (
          <g key={video.label}>
            {video.title ? <title>{video.title}</title> : null}
            <circle
              cx={x}
              cy={y}
              r={NODE_RADII[index]}
              className={index < HIGHLIGHT_COUNT ? 'fill-brand' : 'fill-ink-500'}
            />
            <text
              x={x}
              y={y - 9}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={15}
              className="fill-on-primary font-semibold"
            >
              {video.label}
            </text>
            <text
              x={x}
              y={y + 9}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={11}
              className="fill-canvas"
            >
              계정 {video.accountCount}
            </text>
          </g>
        )
      })}

      {moreVideoCount > 0 ? (
        <g>
          <circle cx={more.x} cy={more.y} r={30} className="fill-canvas" />
          <text
            x={more.x}
            y={more.y - 8}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-ink-700 text-caption font-semibold"
          >
            +{moreVideoCount}
          </text>
          <text
            x={more.x}
            y={more.y + 10}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={11}
            className="fill-ink-500"
          >
            더보기
          </text>
        </g>
      ) : null}
    </svg>
  )
}
